const Item = require('../models/Item');
const AuditLog = require('../models/AuditLog');
const eventBus = require('../utils/eventBus');
const { invalidateCache } = require('../middleware/cache');

/**
 * @desc    Create a new Lost or Found item report
 * @route   POST /api/items
 * @access  Private (Student, Moderator, Admin)
 */
exports.createItem = async (req, res, next) => {
  try {
    const { title, description, type, category, location, dateOccurred } = req.body;

    // Process uploaded image files if any
    let images = [];
    if (req.files && req.files.length > 0) {
      images = req.files.map((file) => `/uploads/${file.filename}`);
    }

    const isAutoApproved = req.user.role === 'admin';
    const approvalStatus = isAutoApproved ? 'approved' : 'pending';

    const item = await Item.create({
      title,
      description,
      type,
      category,
      location,
      dateOccurred: dateOccurred || Date.now(),
      images,
      reportedBy: req.user._id,
      status: 'open',
      approvalStatus,
      approvedBy: isAutoApproved ? req.user._id : null,
      approvedAt: isAutoApproved ? Date.now() : null,
    });

    // Record audit log
    await AuditLog.create({
      actor: req.user._id,
      action: 'ITEM_CREATED',
      targetType: 'Item',
      targetId: item._id,
      details: {
        title: item.title,
        type: item.type,
        category: item.category,
        approvalStatus,
      },
    });

    invalidateCache('/api/items');
    eventBus.emit('item:reported', {
      itemId: item._id,
      type: item.type,
      category: item.category,
    });

    res.status(201).json({
      success: true,
      message: isAutoApproved
        ? `${type.toUpperCase()} item report created and published.`
        : `${type.toUpperCase()} item report submitted. It will appear on public listings once approved by an admin.`,
      item,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Browse & search items with filters & pagination
 * @route   GET /api/items
 * @access  Public
 */
exports.getItems = async (req, res, next) => {
  try {
    const {
      type,
      category,
      location,
      keyword,
      status,
      startDate,
      endDate,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      order = 'desc',
    } = req.query;

    const query = {};
    const andConditions = [
      {
        $or: [{ approvalStatus: 'approved' }, { approvalStatus: { $exists: false } }],
      },
    ];

    // Filter by type ('lost' or 'found')
    if (type) {
      query.type = type.toLowerCase();
    }

    // Filter by category
    if (category && category !== 'All') {
      query.category = category;
    }

    // Filter by status (default shows 'open' or specific status)
    if (status) {
      query.status = status;
    }

    // Filter by location (case-insensitive substring)
    if (location) {
      query.location = { $regex: location.trim(), $options: 'i' };
    }

    // Keyword search across title, description, and location
    if (keyword && keyword.trim()) {
      const term = keyword.trim();
      andConditions.push({
        $or: [
          { title: { $regex: term, $options: 'i' } },
          { description: { $regex: term, $options: 'i' } },
          { location: { $regex: term, $options: 'i' } },
        ],
      });
    }

    query.$and = andConditions;

    // Date range filter
    if (startDate || endDate) {
      query.dateOccurred = {};
      if (startDate) query.dateOccurred.$gte = new Date(startDate);
      if (endDate) query.dateOccurred.$lte = new Date(endDate);
    }

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 10;
    const skip = (pageNum - 1) * limitNum;

    const sortOptions = {};
    sortOptions[sortBy] = order === 'asc' ? 1 : -1;

    const total = await Item.countDocuments(query);
    const items = await Item.find(query)
      .populate('reportedBy', 'name email role studentId')
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      count: items.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
      items,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single item details
 * @route   GET /api/items/:id
 * @access  Public
 */
exports.getItemById = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id)
      .populate('reportedBy', 'name email studentId role phone')
      .populate({
        path: 'resolvedClaim',
        select: 'claimant status reviewedAt reviewNotes',
        populate: { path: 'claimant', select: 'name email' },
      });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found.',
      });
    }

    // Hide unapproved items from public/other students; allow owner, moderator, and admin
    if (item.approvalStatus && item.approvalStatus !== 'approved') {
      const isOwner =
        req.user && item.reportedBy && item.reportedBy._id.toString() === req.user._id.toString();
      const isStaff = req.user && ['admin', 'moderator'].includes(req.user.role);
      if (!isOwner && !isStaff) {
        return res.status(403).json({
          success: false,
          message: 'This report is awaiting administrator approval and is not publicly visible yet.',
        });
      }
    }

    res.status(200).json({
      success: true,
      item,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get items reported by current logged in user
 * @route   GET /api/items/me/reports
 * @access  Private
 */
exports.getMyReports = async (req, res, next) => {
  try {
    const items = await Item.find({ reportedBy: req.user._id }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: items.length,
      items,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update item report
 * @route   PUT /api/items/:id
 * @access  Private (Owner or Admin)
 */
exports.updateItem = async (req, res, next) => {
  try {
    let item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found.',
      });
    }

    // Verify ownership or admin privileges
    if (
      item.reportedBy.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this item report.',
      });
    }

    const { title, description, category, location, dateOccurred, status } = req.body;
    if (title) item.title = title;
    if (description) item.description = description;
    if (category) item.category = category;
    if (location) item.location = location;
    if (dateOccurred) item.dateOccurred = dateOccurred;
    if (status && ['open', 'claimed', 'resolved'].includes(status)) item.status = status;

    if (req.files && req.files.length > 0) {
      const newImages = req.files.map((file) => `/uploads/${file.filename}`);
      item.images = [...item.images, ...newImages];
    }

    await item.save();
    invalidateCache('/api/items');

    await AuditLog.create({
      actor: req.user._id,
      action: 'ITEM_UPDATED',
      targetType: 'Item',
      targetId: item._id,
      details: { updatedFields: Object.keys(req.body) },
    });

    res.status(200).json({
      success: true,
      message: 'Item updated successfully.',
      item,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete item report
 * @route   DELETE /api/items/:id
 * @access  Private (Owner or Admin)
 */
exports.deleteItem = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found.',
      });
    }

    if (
      item.reportedBy.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this item report.',
      });
    }

    await item.deleteOne();
    invalidateCache('/api/items');

    await AuditLog.create({
      actor: req.user._id,
      action: 'ITEM_DELETED',
      targetType: 'Item',
      targetId: req.params.id,
      details: { title: item.title, type: item.type },
    });

    res.status(200).json({
      success: true,
      message: 'Item report deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Smart Match suggestion (Section 6.4 in synopsis)
 *          Finds opposite type items with category, title, or location similarity
 * @route   GET /api/items/:id/smart-matches
 * @access  Public
 */
exports.getSmartMatches = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found.',
      });
    }

    // Look for opposite items (lost <-> found) in open/claimed state
    const oppositeType = item.type === 'lost' ? 'found' : 'lost';

    // Match criteria: Same category, or keyword overlap in title
    const titleWords = item.title
      .split(' ')
      .filter((w) => w.length > 3)
      .join('|');

    const potentialMatches = await Item.find({
      _id: { $ne: item._id },
      type: oppositeType,
      status: { $ne: 'resolved' },
      $and: [
        {
          $or: [{ approvalStatus: 'approved' }, { approvalStatus: { $exists: false } }],
        },
        {
          $or: [
            { category: item.category },
            { location: { $regex: item.location, $options: 'i' } },
            ...(titleWords ? [{ title: { $regex: titleWords, $options: 'i' } }] : []),
          ],
        },
      ],
    })
      .populate('reportedBy', 'name email role')
      .limit(5);

    res.status(200).json({
      success: true,
      sourceItem: {
        id: item._id,
        title: item.title,
        type: item.type,
        category: item.category,
        location: item.location,
      },
      matchesCount: potentialMatches.length,
      matches: potentialMatches,
    });
  } catch (error) {
    next(error);
  }
};
