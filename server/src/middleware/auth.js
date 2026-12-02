const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function authenticate(req, res, next) {
  const token = req.cookies && req.cookies.accessToken;
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required',
      data: null
    });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    const user = await User.findById(payload.sub)
      .select('role isBlocked isApproved cgpa branch targetRole preferredLocation backlogs resume company');
    if (!user || user.isBlocked || (user.role === 'recruiter' && !user.isApproved)) {
      return res.status(401).json({
        success: false,
        message: 'Account is unavailable',
        data: null
      });
    }
    req.user = {
      id: user.id,
      role: user.role,
      cgpa: user.cgpa,
      branch: user.branch,
      targetRole: user.targetRole,
      preferredLocation: user.preferredLocation,
      backlogs: user.backlogs,
      resume: user.resume,
      company: user.company
    };
    return next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Access token is invalid or expired',
        data: null
      });
    }
    return next(error);
  }
}

module.exports = authenticate;
