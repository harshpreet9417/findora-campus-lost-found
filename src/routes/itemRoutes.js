const express = require('express');
const router = express.Router();
const {
  createItem,
  getItems,
  getItemById,
  getMyReports,
  updateItem,
  deleteItem,
  getSmartMatches,
} = require('../controllers/itemController');
const { authenticateToken, optionalAuthenticate } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { cacheMiddleware } = require('../middleware/cache');
const { itemValidation } = require('../middleware/validate');

// Public browsing & searching (cached for 30s)
router.get('/', cacheMiddleware(30), getItems);
router.get('/me/reports', authenticateToken, getMyReports);
router.get('/:id', optionalAuthenticate, getItemById);
router.get('/:id/smart-matches', getSmartMatches);

// Protected report actions
router.post('/', authenticateToken, upload.array('images', 5), itemValidation, createItem);
router.put('/:id', authenticateToken, upload.array('images', 5), updateItem);
router.delete('/:id', authenticateToken, deleteItem);

module.exports = router;
