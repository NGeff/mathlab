const { body, param, query, validationResult } = require('express-validator');
const { USER_ROLES, DIFFICULTY_LEVELS } = require('../config/constants');

exports.handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

exports.registerValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ max: 100 }).withMessage('Name cannot exceed 100 characters'),
  body('email')
    .isString().withMessage('Email must be a string')
    .trim()
    .isEmail().withMessage('Valid email is required')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 12 }).withMessage('Password must be at least 12 characters')
    .matches(/[a-z]/).withMessage('Password must contain a lowercase letter')
    .matches(/[A-Z]/).withMessage('Password must contain an uppercase letter')
    .matches(/\d/).withMessage('Password must contain a number')
    .matches(/[@$!%*?&#]/).withMessage('Password must contain a special character (@$!%*?&#)'),
  body('credentials')
    .optional()
    .isString().withMessage('Credentials must be a string'),
  body('specializations')
    .optional()
    .isArray().withMessage('Specializations must be an array'),
];

exports.loginValidation = [
  body('email')
    .isString().withMessage('Email must be a string')
    .trim()
    .isEmail().withMessage('Valid email is required'),
  body('password')
    .isString().withMessage('Password must be a string')
    .notEmpty().withMessage('Password is required'),
];

exports.lessonValidation = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ max: 200 }).withMessage('Title cannot exceed 200 characters'),
  body('description')
    .trim()
    .notEmpty().withMessage('Description is required')
    .isLength({ max: 2000 }).withMessage('Description cannot exceed 2000 characters'),
  body('subject')
    .notEmpty().withMessage('Subject is required')
    .isMongoId().withMessage('Invalid subject ID'),
  body('difficulty')
    .optional()
    .isIn(Object.values(DIFFICULTY_LEVELS))
    .withMessage('Invalid difficulty level'),
  body('tags')
    .optional()
    .isArray().withMessage('Tags must be an array'),
];

exports.commentValidation = [
  body('content')
    .trim()
    .notEmpty().withMessage('Comment content is required')
    .isLength({ max: 1000 }).withMessage('Comment cannot exceed 1000 characters'),
];

exports.paginationValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be 1-50'),
];

exports.mongoIdValidation = (field = 'id') => [
  param(field).isMongoId().withMessage('Invalid ID format'),
];