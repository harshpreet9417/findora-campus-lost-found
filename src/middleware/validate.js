const { body, validationResult } = require('express-validator');

/**
 * Middleware to check validation errors from express-validator chains
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors
        .array()
        .map((err) => err.msg)
        .join(', '),
      errors: errors.array(),
    });
  }
  next();
};

const registerValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ max: 100 })
    .withMessage('Name cannot exceed 100 characters')
    .escape(),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('studentId').optional().trim().escape(),
  body('phone').optional().trim().escape(),
  handleValidationErrors,
];

const loginValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidationErrors,
];

const itemValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Item title is required')
    .isLength({ max: 120 })
    .withMessage('Title cannot exceed 120 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Item description is required')
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),
  body('type')
    .trim()
    .toLowerCase()
    .isIn(['lost', 'found'])
    .withMessage('Type must be either "lost" or "found"'),
  body('location')
    .trim()
    .notEmpty()
    .withMessage('Campus location is required')
    .isLength({ max: 150 })
    .withMessage('Location cannot exceed 150 characters'),
  handleValidationErrors,
];

const claimValidation = [
  body('itemId')
    .trim()
    .notEmpty()
    .withMessage('Item ID is required')
    .isMongoId()
    .withMessage('Invalid item ID format'),
  body('proofDescription')
    .trim()
    .notEmpty()
    .withMessage('Private proof description is required')
    .isLength({ max: 2000 })
    .withMessage('Proof description cannot exceed 2000 characters'),
  handleValidationErrors,
];

module.exports = {
  handleValidationErrors,
  registerValidation,
  loginValidation,
  itemValidation,
  claimValidation,
};
