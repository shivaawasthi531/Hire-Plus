const { validationResult } = require('express-validator');

function rejectUnknownFields(allowedFields) {
  const allowed = new Set(allowedFields);
  return (req, res, next) => {
    const unknown = Object.keys(req.body || {}).filter((field) => !allowed.has(field));
    if (unknown.length) {
      if (req.file) {
        require('fs').unlink(req.file.path, () => {});
      }
      return res.status(400).json({
        success: false,
        message: 'Unexpected request fields',
        data: unknown.map((field) => ({ field, message: 'Field is not allowed' }))
      });
    }
    return next();
  };
}

function validateRequest(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    if (req.file) {
      require('fs').unlink(req.file.path, () => {});
    }
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      data: errors.array().map(({ path, msg }) => ({ field: path, message: msg }))
    });
  }
  return next();
}

function requireNonEmptyBody(req, res, next) {
  if (!Object.keys(req.body || {}).length) {
    return res.status(400).json({
      success: false,
      message: 'At least one field is required',
      data: null
    });
  }
  return next();
}

module.exports = { rejectUnknownFields, validateRequest, requireNonEmptyBody };
