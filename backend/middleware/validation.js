const { body, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Something Goes Wrong Please check again',
      errors: errors.array()
    });
  }
  next();
};

// 🔹 User registration
const validateRegister = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number'),
  handleValidationErrors
];

// 🔹 User login
const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  handleValidationErrors
];

// 🔹 Feedback submission
const validateFeedback = [
  body('feedback')
    .trim()
    .isLength({ min: 3, max: 1000 }) 
    .withMessage('Feedback must be between 3 and 1000 characters'),
  body('category')
    .isIn(['venue', 'organization', 'content', 'catering', 'networking', 'overall'])
    .withMessage('Invalid category'),
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  handleValidationErrors
];

// 🔹 Event creation/update
const validateEvent = [
  body('title')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be between 5 and 200 characters'),
  body('description')
    .trim()
    .isLength({ min: 20, max: 1000 })
    .withMessage('Description must be between 20 and 1000 characters'),
  body('date')
    .isISO8601()
    .toDate()
    .withMessage('Please provide a valid date'),
  body('time')
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Please provide time in HH:MM format'),
  body('venue')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Venue must be between 5 and 200 characters'),
  body('organizer')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Organizer must be between 2 and 100 characters'),
  body('capacity')
    .isInt({ min: 1 })
    .withMessage('Capacity must be a positive integer'),
  body('registrationUrl')
    .optional()
    .isURL()
    .withMessage('Please provide a valid URL'),
  handleValidationErrors
];

module.exports = {
  validateRegister,
  validateLogin,
  validateFeedback,
  validateEvent,
  handleValidationErrors
};
