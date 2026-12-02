const express = require('express');
const { body, param, query } = require('express-validator');
const adminController = require('../controllers/admin.controller');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const { rejectUnknownFields, validateRequest } = require('../middleware/requestValidation');

const router = express.Router();
router.use(authenticate, authorize('admin'));

router.get('/stats', adminController.stats);
router.patch(
  '/recruiters/:id/approve',
  param('id').isMongoId(),
  rejectUnknownFields([]),
  validateRequest,
  adminController.approveRecruiter
);
router.patch(
  '/users/:id/block',
  param('id').isMongoId(),
  rejectUnknownFields(['isBlocked']),
  body('isBlocked').optional().isBoolean().withMessage('isBlocked must be a boolean').toBoolean(),
  validateRequest,
  adminController.blockUser
);
router.get(
  '/users',
  [
    query('role').optional().isIn(['admin', 'student', 'recruiter']),
    query('isBlocked').optional().isBoolean(),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('search').optional().isLength({ max: 100 })
  ],
  validateRequest,
  adminController.listUsers
);

module.exports = router;
