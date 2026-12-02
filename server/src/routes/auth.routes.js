const express = require('express');
const rateLimit = require('express-rate-limit');
const { body } = require('express-validator');
const authController = require('../controllers/auth.controller');
const authenticate = require('../middleware/auth');
const { uploadResume } = require('../middleware/uploadResume');
const { rejectUnknownFields, validateRequest } = require('../middleware/requestValidation');

const router = express.Router();
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many authentication attempts. Try again later.', data: null }
});

const registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }),
  body('email').trim().isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password').isString().isLength({ min: 8, max: 72 }).withMessage('Password must be 8 to 72 characters'),
  body('role').isIn(['student', 'recruiter']).withMessage('Role must be student or recruiter'),
  body('cgpa').optional().isFloat({ min: 0, max: 10 }).withMessage('CGPA must be between 0 and 10'),
  body('branch').optional().trim().isLength({ max: 100 }),
  body('backlogs').optional().isInt({ min: 0 }).withMessage('Backlogs cannot be negative'),
  body('company').if(body('role').equals('recruiter')).trim().notEmpty().withMessage('Company is required for recruiters')
];

const loginValidation = [
  body('email').trim().isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password').isString().notEmpty().withMessage('Password is required')
];

router.post('/register', authLimiter, registerValidation, authController.register);
router.post('/login', authLimiter, loginValidation, authController.login);
router.post('/refresh', authLimiter, authController.refresh);
router.post('/logout', authController.logout);
router.get('/me', authenticate, authController.me);
router.patch(
  '/profile',
  authenticate,
  uploadResume,
  rejectUnknownFields(['name', 'cgpa', 'branch', 'targetRole', 'preferredLocation', 'backlogs', 'company']),
  [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty').isLength({ max: 100 }),
    body('cgpa').optional().isFloat({ min: 0, max: 10 }).withMessage('CGPA must be between 0 and 10').toFloat(),
    body('branch').optional().trim().isLength({ max: 100 }),
    body('targetRole').optional().trim().isLength({ max: 100 }),
    body('preferredLocation').optional().trim().isLength({ max: 150 }),
    body('backlogs').optional().isInt({ min: 0 }).withMessage('Backlogs cannot be negative').toInt(),
    body('company').optional().trim().notEmpty().withMessage('Company cannot be empty').isLength({ max: 150 })
  ],
  validateRequest,
  authController.updateProfile
);

module.exports = router;
