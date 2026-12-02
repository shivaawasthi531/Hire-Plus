const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User');
const Application = require('../models/Application');
const fs = require('fs');
const path = require('path');

const ACCESS_COOKIE = 'accessToken';
const REFRESH_COOKIE = 'refreshToken';
const ACCESS_TTL_MS = 15 * 60 * 1000;
const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function cookieOptions(maxAge) {
  const production = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: production,
    sameSite: production ? 'none' : 'lax',
    ...(process.env.COOKIE_DOMAIN ? { domain: process.env.COOKIE_DOMAIN } : {}),
    path: '/',
    maxAge
  };
}

function clearAuthCookies(res) {
  const { maxAge, ...options } = cookieOptions(0);
  res.clearCookie(ACCESS_COOKIE, options);
  res.clearCookie(REFRESH_COOKIE, options);
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function createTokens(user) {
  if (!process.env.JWT_ACCESS_SECRET || !process.env.JWT_REFRESH_SECRET) {
    throw new Error('JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be configured');
  }

  const payload = { sub: user.id, role: user.role };
  return {
    accessToken: jwt.sign(payload, process.env.JWT_ACCESS_SECRET, { expiresIn: '15m' }),
    refreshToken: jwt.sign(payload, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' })
  };
}

async function issueSession(user, res) {
  const tokens = createTokens(user);
  user.refreshTokenHash = hashToken(tokens.refreshToken);
  await user.save();
  res.cookie(ACCESS_COOKIE, tokens.accessToken, cookieOptions(ACCESS_TTL_MS));
  res.cookie(REFRESH_COOKIE, tokens.refreshToken, cookieOptions(REFRESH_TTL_MS));
}

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    cgpa: user.cgpa,
    branch: user.branch,
    targetRole: user.targetRole,
    preferredLocation: user.preferredLocation,
    backlogs: user.backlogs,
    resume: user.resume,
    company: user.company,
    isApproved: user.isApproved,
    isBlocked: user.isBlocked
  };
}

function invalidInput(res, errors) {
  return res.status(400).json({
    success: false,
    message: 'Validation failed',
    data: errors.array().map(({ path, msg }) => ({ field: path, message: msg }))
  });
}

async function register(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return invalidInput(res, errors);
  }

  try {
    const { name, email, password, role, cgpa, branch, backlogs, company } = req.body;
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email is already registered', data: null });
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
      ...(cgpa !== undefined ? { cgpa } : {}),
      ...(branch !== undefined ? { branch } : {}),
      ...(backlogs !== undefined ? { backlogs } : {}),
      ...(company !== undefined ? { company } : {}),
      isApproved: role === 'student'
    });

    return res.status(201).json({
      success: true,
      message: role === 'recruiter'
        ? 'Registration submitted. An administrator must approve your account before login.'
        : 'Registration successful',
      data: { user: publicUser(user) }
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'Email is already registered', data: null });
    }
    return next(error);
  }
}

async function login(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return invalidInput(res, errors);
  }

  try {
    const user = await User.findOne({ email: req.body.email.toLowerCase() }).select('+password');
    if (!user || !(await user.comparePassword(req.body.password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password', data: null });
    }
    if (user.isBlocked) {
      return res.status(403).json({ success: false, message: 'This account has been blocked', data: null });
    }
    if (user.role === 'recruiter' && !user.isApproved) {
      return res.status(403).json({ success: false, message: 'Recruiter account is awaiting administrator approval', data: null });
    }

    await issueSession(user, res);
    return res.json({ success: true, message: 'Login successful', data: { user: publicUser(user) } });
  } catch (error) {
    return next(error);
  }
}

async function refresh(req, res, next) {
  const token = req.cookies && req.cookies[REFRESH_COOKIE];
  if (!token) {
    return res.status(401).json({ success: false, message: 'Refresh token is required', data: null });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(payload.sub).select('+refreshTokenHash');
    if (!user || !user.refreshTokenHash || user.refreshTokenHash !== hashToken(token)) {
      clearAuthCookies(res);
      return res.status(401).json({ success: false, message: 'Refresh token is invalid or expired', data: null });
    }
    if (user.isBlocked || (user.role === 'recruiter' && !user.isApproved)) {
      user.refreshTokenHash = undefined;
      await user.save();
      clearAuthCookies(res);
      return res.status(403).json({ success: false, message: 'This account cannot sign in', data: null });
    }

    await issueSession(user, res);
    return res.json({ success: true, message: 'Session refreshed', data: { user: publicUser(user) } });
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      clearAuthCookies(res);
      return res.status(401).json({ success: false, message: 'Refresh token is invalid or expired', data: null });
    }
    return next(error);
  }
}

async function logout(req, res, next) {
  const token = req.cookies && req.cookies[REFRESH_COOKIE];
  try {
    if (token) {
      try {
        const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
        const user = await User.findById(payload.sub).select('+refreshTokenHash');
        if (user && user.refreshTokenHash === hashToken(token)) {
          user.refreshTokenHash = undefined;
          await user.save();
        }
      } catch (error) {
        if (error.name !== 'JsonWebTokenError' && error.name !== 'TokenExpiredError') {
          throw error;
        }
      }
    }
    clearAuthCookies(res);
    return res.json({ success: true, message: 'Logged out successfully', data: null });
  } catch (error) {
    return next(error);
  }
}

async function me(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user || user.isBlocked) {
      return res.status(401).json({ success: false, message: 'Account is unavailable', data: null });
    }
    return res.json({ success: true, message: 'Current user', data: { user: publicUser(user) } });
  } catch (error) {
    return next(error);
  }
}

async function updateProfile(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      if (req.file) {
        fs.unlink(req.file.path, () => {});
      }
      return invalidInput(res, errors);
    }

    const allowedFields = req.user.role === 'student'
      ? ['name', 'cgpa', 'branch', 'targetRole', 'preferredLocation', 'backlogs']
      : req.user.role === 'recruiter'
        ? ['name', 'company']
        : ['name'];
    const unsupported = Object.keys(req.body).filter((field) => !allowedFields.includes(field));
    if (unsupported.length) {
      if (req.file) {
        fs.unlink(req.file.path, () => {});
      }
      return res.status(400).json({
        success: false,
        message: 'Fields are not editable for this account',
        data: unsupported.map((field) => ({ field, message: 'Field is not allowed' }))
      });
    }

    const user = await User.findById(req.user.id);
    if (!user || user.isBlocked) {
      if (req.file) {
        fs.unlink(req.file.path, () => {});
      }
      return res.status(401).json({ success: false, message: 'Account is unavailable', data: null });
    }
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
      }
    }
    if (req.file) {
      const oldResume = user.resume;
      user.resume = path.basename(req.file.filename);
      await user.save();
      if (oldResume && oldResume !== user.resume && /^[a-f\d]{48}\.pdf$/i.test(oldResume)) {
        const resumeInUse = await Application.exists({ resumeFile: oldResume });
        if (!resumeInUse) {
          fs.unlink(path.resolve(__dirname, '../../uploads', oldResume), () => {});
        }
      }
    } else {
      await user.save();
    }
    return res.json({ success: true, message: 'Profile updated successfully', data: { user: publicUser(user) } });
  } catch (error) {
    if (req.file) {
      fs.unlink(req.file.path, () => {});
    }
    return next(error);
  }
}

module.exports = { register, login, refresh, logout, me, updateProfile };
