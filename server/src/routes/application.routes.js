const express = require('express');
const { body, param } = require('express-validator');
const applicationController = require('../controllers/application.controller');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const { rejectUnknownFields, validateRequest } = require('../middleware/requestValidation');

const router = express.Router();
router.use(authenticate);

router.post(
  '/',
  authorize('student'),
  rejectUnknownFields(['jobId']),
  body('jobId').isMongoId().withMessage('A valid job id is required'),
  validateRequest,
  applicationController.create
);
router.get('/my', authorize('student'), applicationController.mine);
router.get(
  '/job/:jobId',
  authorize('recruiter', 'admin'),
  param('jobId').isMongoId(),
  validateRequest,
  applicationController.forJob
);
router.get(
  '/:id/resume',
  param('id').isMongoId(),
  validateRequest,
  applicationController.downloadResume
);
router.patch(
  '/:id/status',
  authorize('recruiter', 'admin'),
  param('id').isMongoId(),
  rejectUnknownFields(['status']),
  body('status').isIn(['applied', 'shortlisted', 'interview', 'selected', 'rejected'])
    .withMessage('Invalid application status'),
  validateRequest,
  applicationController.updateStatus
);
router.delete('/:id', param('id').isMongoId(), validateRequest, applicationController.remove);

module.exports = router;
