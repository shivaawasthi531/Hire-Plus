const express = require('express');
const { body, param, query } = require('express-validator');
const jobController = require('../controllers/job.controller');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const { rejectUnknownFields, validateRequest, requireNonEmptyBody } = require('../middleware/requestValidation');

const router = express.Router();
const jobFields = ['title', 'company', 'description', 'package', 'location', 'type', 'deadline', 'eligibility'];
const eligibilityRules = [
  body('eligibility').optional().isObject().withMessage('Eligibility must be an object'),
  body('eligibility').optional().custom((eligibility) => {
    const allowed = ['minCgpa', 'branches', 'maxBacklogs'];
    if (eligibility && Object.keys(eligibility).some((field) => !allowed.includes(field))) {
      throw new Error('Eligibility contains an unsupported field');
    }
    return true;
  }),
  body('eligibility.minCgpa').optional().isFloat({ min: 0, max: 10 }).withMessage('Minimum CGPA must be between 0 and 10'),
  body('eligibility.branches').optional().isArray().withMessage('Branches must be an array'),
  body('eligibility.branches.*').optional().isString().trim().isLength({ min: 1, max: 100 }),
  body('eligibility.maxBacklogs').optional().isInt({ min: 0 }).withMessage('Maximum backlogs cannot be negative')
];

const createValidation = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 150 }),
  body('company').trim().notEmpty().withMessage('Company is required').isLength({ max: 150 }),
  body('description').trim().notEmpty().withMessage('Description is required').isLength({ max: 20000 }),
  body('package').optional().isString().trim().isLength({ max: 100 }),
  body('location').trim().notEmpty().withMessage('Location is required').isLength({ max: 150 }),
  body('type').isIn(['full-time', 'part-time', 'internship', 'contract']).withMessage('A valid job type is required'),
  body('deadline').isISO8601().withMessage('A valid deadline is required').toDate()
    .custom((date) => date > new Date()).withMessage('Deadline must be in the future'),
  ...eligibilityRules
];

router.use(authenticate);
router.get('/', jobController.list);
router.get(
  '/recommendations',
  authorize('student'),
  [
    query('q').optional().trim().isLength({ max: 100 }).withMessage('Search query cannot exceed 100 characters'),
    query('location').optional().trim().isLength({ max: 150 }).withMessage('Location cannot exceed 150 characters')
  ],
  validateRequest,
  jobController.recommendations
);
router.post(
  '/',
  authorize('recruiter'),
  rejectUnknownFields(jobFields),
  createValidation,
  validateRequest,
  jobController.create
);
router.get('/:id', param('id').isMongoId(), validateRequest, jobController.getById);
router.put(
  '/:id',
  authorize('recruiter', 'admin'),
  param('id').isMongoId(),
  rejectUnknownFields(jobFields),
  requireNonEmptyBody,
  [
    body('title').optional().trim().notEmpty().isLength({ max: 150 }),
    body('company').optional().trim().notEmpty().isLength({ max: 150 }),
    body('description').optional().trim().notEmpty().isLength({ max: 20000 }),
    body('package').optional().isString().trim().isLength({ max: 100 }),
    body('location').optional().trim().notEmpty().isLength({ max: 150 }),
    body('type').optional().isIn(['full-time', 'part-time', 'internship', 'contract']),
    body('deadline').optional().isISO8601().toDate()
      .custom((date) => date > new Date()).withMessage('Deadline must be in the future'),
    ...eligibilityRules
  ],
  validateRequest,
  jobController.update
);
router.delete('/:id', authorize('recruiter', 'admin'), param('id').isMongoId(), validateRequest, jobController.remove);
router.patch(
  '/:id/approve',
  authorize('admin'),
  param('id').isMongoId(),
  rejectUnknownFields([]),
  validateRequest,
  jobController.approve
);

module.exports = router;
