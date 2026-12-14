const express = require('express');
const router = express.Router();
const {
  submitClaim,
  getMyClaims,
  getClaimById,
  getItemClaims,
} = require('../controllers/claimController');
const { authenticateToken } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { claimValidation } = require('../middleware/validate');

// All claim routes require authentication
router.use(authenticateToken);

router.post('/', upload.array('proofImages', 3), claimValidation, submitClaim);
router.get('/my-claims', getMyClaims);
router.get('/item/:itemId', getItemClaims);
router.get('/:id', getClaimById);

module.exports = router;
