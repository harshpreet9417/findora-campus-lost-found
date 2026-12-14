const { Readable } = require('stream');
const User = require('../models/User');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const AuditLog = require('../models/AuditLog');
const { invalidateCache } = require('../middleware/cache');
const eventBus = require('../utils/eventBus');

/**
 * @desc    Get all users (with search and role filter)
 * @route   GET /api/admin/users
 * @access  Private (Admin only)
 */
exports.getAllUsers = async (req, res, next) => {
  try {
    const { role, search, page = 1, limit = 15 } = req.query;

    const query = {};
    if (role) {
      query.role = role;
    }

    if (search && search.trim()) {
      const term = search.trim();
      query.$or = [
        { name: { $regex: term, $options: 'i' } },
        { email: { $regex: term, $options: 'i' } },
        { studentId: { $regex: term, $options: 'i' } },
      ];
    }

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 15;
    const skip = (pageNum - 1) * limitNum;

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-passwordHash')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      count: users.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
      users,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a user's role (e.g. promote student to moderator)
 * @route   PATCH /api/admin/users/:id/role
 * @access  Private (Admin only)
 */
exports.updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;

    if (!['student', 'moderator', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Must be student, moderator, or admin.',
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    const oldRole = user.role;
    user.role = role;
    await user.save();

    // Log the administrative action
    await AuditLog.create({
      actor: req.user._id,
      action: 'USER_ROLE_UPDATED',
      targetType: 'User',
      targetId: user._id,
      details: { email: user.email, oldRole, newRole: role },
    });

    res.status(200).json({
      success: true,
      message: `User role changed from ${oldRole} to ${role}.`,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    View platform audit logs
 * @route   GET /api/admin/audit-logs
 * @access  Private (Admin only)
 */
exports.getAuditLogs = async (req, res, next) => {
  try {
    const { action, targetType, page = 1, limit = 20 } = req.query;

    const query = {};
    if (action) query.action = action;
    if (targetType) query.targetType = targetType;

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 20;
    const skip = (pageNum - 1) * limitNum;

    const total = await AuditLog.countDocuments(query);
    const logs = await AuditLog.find(query)
      .populate('actor', 'name email role')
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      count: logs.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
      logs,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get overall system platform metrics
 * @route   GET /api/admin/metrics
 * @access  Private (Admin only)
 */
exports.getSystemSummary = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalItems,
      totalClaims,
      totalAuditLogs,
      itemsByStatus,
      usersByRole,
    ] = await Promise.all([
      User.countDocuments(),
      Item.countDocuments(),
      Claim.countDocuments(),
      AuditLog.countDocuments(),
      Item.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      User.aggregate([
        { $group: { _id: '$role', count: { $sum: 1 } } },
      ]),
    ]);

    res.status(200).json({
      success: true,
      summary: {
        totalUsers,
        totalItems,
        totalClaims,
        totalAuditLogs,
        itemsByStatus,
        usersByRole,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Stream audit logs as a downloadable CSV file using Node.js Readable Stream
 * @route   GET /api/admin/audit-logs/export
 * @access  Private (Admin only)
 */
exports.exportAuditLogsCsv = async (req, res, next) => {
  try {
    const logs = await AuditLog.find()
      .populate('actor', 'name email role')
      .sort({ timestamp: -1 })
      .limit(500);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="findora-audit-logs.csv"');

    const lines = ['Timestamp,Action,Actor,TargetType,TargetId,Details'];
    for (const log of logs) {
      const actorName = log.actor?.name || 'System';
      const details = JSON.stringify(log.details || {}).replace(/"/g, '""');
      lines.push(
        `"${new Date(log.timestamp).toISOString()}","${log.action}","${actorName}","${log.targetType}","${log.targetId}","${details}"`
      );
    }

    const csvStream = Readable.from(lines.map((line) => `${line}\n`));
    csvStream.pipe(res);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get reported items for admin approval queue
 * @route   GET /api/admin/items
 * @access  Private (Admin only)
 */
exports.getItemsForApproval = async (req, res, next) => {
  try {
    const { approvalStatus } = req.query;
    const query = {};
    if (approvalStatus) {
      query.approvalStatus = approvalStatus;
    }

    const items = await Item.find(query)
      .populate('reportedBy', 'name email studentId role')
      .populate('approvedBy', 'name email')
      .sort({ createdAt: -1 });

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
 * @desc    Approve or reject a reported item for public display
 * @route   PATCH /api/admin/items/:id/approval
 * @access  Private (Admin only)
 */
exports.reviewItemApproval = async (req, res, next) => {
  try {
    const { approvalStatus } = req.body;

    if (!['approved', 'rejected'].includes(approvalStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Approval status must be "approved" or "rejected".',
      });
    }

    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found.',
      });
    }

    item.approvalStatus = approvalStatus;
    item.approvedBy = req.user._id;
    item.approvedAt = Date.now();
    await item.save();

    invalidateCache('/api/items');
    eventBus.emit('item:approval_updated', {
      itemId: item._id,
      approvalStatus,
    });

    await AuditLog.create({
      actor: req.user._id,
      action: approvalStatus === 'approved' ? 'ITEM_APPROVED' : 'ITEM_REJECTED',
      targetType: 'Item',
      targetId: item._id,
      details: { title: item.title, type: item.type, approvalStatus },
    });

    res.status(200).json({
      success: true,
      message:
        approvalStatus === 'approved'
          ? 'Item report approved and published to campus listings.'
          : 'Item report rejected and hidden from public listings.',
      item,
    });
  } catch (error) {
    next(error);
  }
};
