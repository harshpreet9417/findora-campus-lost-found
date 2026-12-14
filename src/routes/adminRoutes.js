const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  updateUserRole,
  getAuditLogs,
  getSystemSummary,
  exportAuditLogsCsv,
  getItemsForApproval,
  reviewItemApproval,
} = require('../controllers/adminController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// All administrative routes require login & role 'admin'
router.use(authenticateToken);
router.use(authorizeRoles('admin'));

router.get('/users', getAllUsers);
router.patch('/users/:id/role', updateUserRole);
router.get('/items', getItemsForApproval);
router.patch('/items/:id/approval', reviewItemApproval);
router.get('/audit-logs', getAuditLogs);
router.get('/audit-logs/export', exportAuditLogsCsv);
router.get('/metrics', getSystemSummary);

module.exports = router;
