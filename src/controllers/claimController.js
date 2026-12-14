const Claim = require('../models/Claim');
const Item = require('../models/Item');
const AuditLog = require('../models/AuditLog');
const eventBus = require('../utils/eventBus');
const { invalidateCache } = require('../middleware/cache');

/**
 * @desc    Submit a claim for an item with private proof of ownership
 * @route   POST /api/claims
 * @access  Private (Students, Campus members)
 */
exports.submitClaim = async (req, res, next) => {
  try {
    const { itemId, proofDescription } = req.body;

    if (!itemId || !proofDescription) {
      return res.status(400).json({
        success: false,
        message: 'Item ID and private proof description are required.',
      });
    }

    const item = await Item.findById(itemId);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found.',
      });
    }

    if (item.status === 'resolved') {
      return res.status(400).json({
        success: false,
        message: 'This item has already been resolved and closed.',
      });
    }

    // Do not allow claiming your own reported item
    if (item.reportedBy.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot submit a claim for an item you reported yourself.',
      });
    }

    // Check for an existing pending claim by this user for this item
    const existingClaim = await Claim.findOne({
      item: itemId,
      claimant: req.user._id,
      status: 'pending',
    });

    if (existingClaim) {
      return res.status(400).json({
        success: false,
        message: 'You already have an active pending claim for this item.',
      });
    }

    // Handle proof image uploads
    let proofImages = [];
    if (req.files && req.files.length > 0) {
      proofImages = req.files.map((file) => `/uploads/${file.filename}`);
    }

    const claim = await Claim.create({
      item: itemId,
      claimant: req.user._id,
      proofDescription,
      proofImages,
      status: 'pending',
    });

    // Optionally update item status to 'claimed' if currently 'open'
    if (item.status === 'open') {
      item.status = 'claimed';
      await item.save();
    }

    // Record audit log
    await AuditLog.create({
      actor: req.user._id,
      action: 'CLAIM_SUBMITTED',
      targetType: 'Claim',
      targetId: claim._id,
      details: { itemId: item._id, itemTitle: item.title },
    });

    invalidateCache('/api/items');
    eventBus.emit('claim:submitted', { claimId: claim._id, itemId: item._id });

    res.status(201).json({
      success: true,
      message:
        'Your claim with private proof has been securely submitted for moderator review.',
      claim,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all claims submitted by the logged in user
 * @route   GET /api/claims/my-claims
 * @access  Private
 */
exports.getMyClaims = async (req, res, next) => {
  try {
    const claims = await Claim.find({ claimant: req.user._id })
      .populate('item', 'title category location dateOccurred status type images')
      .populate('reviewedBy', 'name role')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: claims.length,
      claims,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single claim details (Protected: Claimant, Moderator, Admin only)
 * @route   GET /api/claims/:id
 * @access  Private
 */
exports.getClaimById = async (req, res, next) => {
  try {
    const claim = await Claim.findById(req.params.id)
      .populate('claimant', 'name email studentId phone')
      .populate('item')
      .populate('reviewedBy', 'name role');

    if (!claim) {
      return res.status(404).json({
        success: false,
        message: 'Claim not found.',
      });
    }

    // Privacy Guard: Private claim evidence should never be accessible to unrelated users
    const isClaimant = claim.claimant._id.toString() === req.user._id.toString();
    const isStaff = ['moderator', 'admin'].includes(req.user.role);

    if (!isClaimant && !isStaff) {
      return res.status(403).json({
        success: false,
        message:
          'Access forbidden: Private claim evidence can only be viewed by claimant or moderators.',
      });
    }

    res.status(200).json({
      success: true,
      claim,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get claims for a specific item (Moderator/Admin or Item Owner only)
 * @route   GET /api/claims/item/:itemId
 * @access  Private
 */
exports.getItemClaims = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.itemId);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found.',
      });
    }

    const isOwner = item.reportedBy.toString() === req.user._id.toString();
    const isStaff = ['moderator', 'admin'].includes(req.user.role);

    if (!isOwner && !isStaff) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view claims for this item.',
      });
    }

    const claims = await Claim.find({ item: req.params.itemId })
      .populate('claimant', 'name email studentId phone')
      .populate('reviewedBy', 'name role')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: claims.length,
      claims,
    });
  } catch (error) {
    next(error);
  }
};
