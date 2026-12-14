const express = require('express');
const router = express.Router();
const {
  getAllClaims,
  reviewClaim,
  resolveItem,
  getModerationStats,
} = require('../controllers/modController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// All moderation routes require login & role 'moderator' or 'admin'
router.use(authenticateToken);
router.use(authorizeRoles('moderator', 'admin'));

router.get('/claims', getAllClaims);
router.patch('/claims/:id', reviewClaim);
router.patch('/items/:id/resolve', resolveItem);
router.get('/stats', getModerationStats);

module.exports = router;
