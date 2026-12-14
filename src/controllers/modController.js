const Claim = require('../models/Claim');
const Item = require('../models/Item');
const AuditLog = require('../models/AuditLog');
const eventBus = require('../utils/eventBus');
const { invalidateCache } = require('../middleware/cache');

/**
 * @desc    Get all claims for moderation review
 * @route   GET /api/moderation/claims
 * @access  Private (Moderator, Admin)
 */
exports.getAllClaims = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const filter = {};
    if (status) {
      filter.status = status;
    }

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 10;
    const skip = (pageNum - 1) * limitNum;

    const total = await Claim.countDocuments(filter);
    const claims = await Claim.find(filter)
      .populate('claimant', 'name email studentId phone')
      .populate('item', 'title category location type status images')
      .populate('reviewedBy', 'name role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      count: claims.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
      claims,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Review a claim (Approve or Reject with review notes)
 * @route   PATCH /api/moderation/claims/:id
 * @access  Private (Moderator, Admin)
 */
exports.reviewClaim = async (req, res, next) => {
  try {
    const { status, reviewNotes } = req.body;

    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be approved, rejected, or pending.',
      });
    }

    const claim = await Claim.findById(req.params.id).populate('item');
    if (!claim) {
      return res.status(404).json({
        success: false,
        message: 'Claim not found.',
      });
    }

    claim.status = status;
    claim.reviewedBy = req.user._id;
    claim.reviewedAt = Date.now();
    if (reviewNotes !== undefined) {
      claim.reviewNotes = reviewNotes;
    }

    await claim.save();

    // If approved, update associated item status and set resolvedClaim reference
    if (status === 'approved' && claim.item) {
      const item = await Item.findById(claim.item._id);
      if (item) {
        item.status = 'claimed';
        item.resolvedClaim = claim._id;
        await item.save();

        // Automatically reject other pending claims for this item
        await Claim.updateMany(
          { item: item._id, _id: { $ne: claim._id }, status: 'pending' },
          {
            status: 'rejected',
            reviewedBy: req.user._id,
            reviewedAt: Date.now(),
            reviewNotes: 'Another claim was verified and approved for this item.',
          }
        );
      }
    }

    // Audit log
    await AuditLog.create({
      actor: req.user._id,
      action: `CLAIM_${status.toUpperCase()}`,
      targetType: 'Claim',
      targetId: claim._id,
      details: {
        itemId: claim.item ? claim.item._id : null,
        decision: status,
        notes: reviewNotes,
      },
    });

    invalidateCache('/api/items');
    eventBus.emit('claim:reviewed', { claimId: claim._id, status });

    res.status(200).json({
      success: true,
      message: `Claim has been ${status} successfully.`,
      claim,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark an item as resolved after successful physical campus handover
 * @route   PATCH /api/moderation/items/:id/resolve
 * @access  Private (Moderator, Admin)
 */
exports.resolveItem = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found.',
      });
    }

    item.status = 'resolved';
    await item.save();
    invalidateCache('/api/items');
    eventBus.emit('item:resolved', { itemId: item._id });

    await AuditLog.create({
      actor: req.user._id,
      action: 'ITEM_RESOLVED',
      targetType: 'Item',
      targetId: item._id,
      details: { title: item.title, handoverCompleted: true },
    });

    res.status(200).json({
      success: true,
      message: 'Item has been marked as resolved. Handover recorded.',
      item,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get moderation overview counts & metrics
 * @route   GET /api/moderation/stats
 * @access  Private (Moderator, Admin)
 */
exports.getModerationStats = async (req, res, next) => {
  try {
    const [
      pendingClaims,
      approvedClaims,
      openLostItems,
      openFoundItems,
      resolvedItems,
    ] = await Promise.all([
      Claim.countDocuments({ status: 'pending' }),
      Claim.countDocuments({ status: 'approved' }),
      Item.countDocuments({ type: 'lost', status: 'open' }),
      Item.countDocuments({ type: 'found', status: 'open' }),
      Item.countDocuments({ status: 'resolved' }),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        pendingClaims,
        approvedClaims,
        openLostItems,
        openFoundItems,
        resolvedItems,
      },
    });
  } catch (error) {
    next(error);
  }
};
