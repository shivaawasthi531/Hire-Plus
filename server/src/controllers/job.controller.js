const Job = require('../models/Job');
const Application = require('../models/Application');
const { searchJSearch } = require('../services/jsearch.service');
const { validationResult } = require('express-validator');

function invalidInput(req, res) {
  const errors = validationResult(req);
  return res.status(400).json({
    success: false,
    message: 'Validation failed',
    data: errors.array().map(({ path, msg }) => ({ field: path, message: msg }))
  });
}

function isEligible(job, user) {
  const eligibility = job.eligibility || {};
  return (user.cgpa || 0) >= (eligibility.minCgpa || 0)
    && (user.backlogs || 0) <= (eligibility.maxBacklogs == null ? Infinity : eligibility.maxBacklogs)
    && (!eligibility.branches.length || eligibility.branches.includes(user.branch));
}

function jobQueryForUser(user) {
  if (user.role === 'admin') {
    return {};
  }
  if (user.role === 'recruiter') {
    return { postedBy: user.id };
  }

  return {
    isApproved: true,
    isClosed: false,
    deadline: { $gt: new Date() },
    'eligibility.minCgpa': { $lte: user.cgpa || 0 },
    $and: [
      { $or: [{ 'eligibility.maxBacklogs': null }, { 'eligibility.maxBacklogs': { $gte: user.backlogs || 0 } }] },
      { $or: [{ 'eligibility.branches': { $size: 0 } }, { 'eligibility.branches': user.branch }] }
    ]
  };
}

async function list(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
    const query = jobQueryForUser(req.user);
    const filters = [];

    if (typeof req.query.q === 'string' && req.query.q.trim()) {
      const search = req.query.q.trim().slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filters.push({
        $or: [
          { title: { $regex: search, $options: 'i' } },
          { company: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } }
        ]
      });
    }
    if (typeof req.query.type === 'string' && req.query.type) {
      filters.push({ type: req.query.type.toLowerCase() });
    }
    if (typeof req.query.location === 'string' && req.query.location.trim()) {
      const location = req.query.location.trim().slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filters.push({ location: { $regex: location, $options: 'i' } });
    }
    if (filters.length) {
      query.$and = (query.$and || []).concat(filters);
    }

    const [jobs, total] = await Promise.all([
      Job.find(query)
        .populate('postedBy', 'name company')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Job.countDocuments(query)
    ]);
    return res.json({
      success: true,
      message: 'Jobs retrieved successfully',
      data: { jobs, pagination: { page, limit, total, pages: Math.ceil(total / limit) } }
    });
  } catch (error) {
    return next(error);
  }
}

async function recommendations(req, res, next) {
  const searchTerms = [req.query.q || req.user.targetRole, req.user.branch].filter(Boolean);
  const searchTerm = searchTerms.length ? `${searchTerms.join(' ')} jobs` : '';
  if (!searchTerm) {
    return res.status(400).json({
      success: false,
      message: 'Add a target role or branch to your profile to get job recommendations.',
      data: null
    });
  }

  try {
    const jobs = await searchJSearch({
      query: searchTerm,
      location: req.query.location || req.user.preferredLocation || ''
    });
    return res.json({
      success: true,
      message: 'Job recommendations retrieved successfully',
      data: { jobs }
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.publicMessage || 'Unable to retrieve job recommendations.',
        data: null
      });
    }
    return next(error);
  }
}

async function getById(req, res, next) {
  try {
    const job = await Job.findById(req.params.id).populate('postedBy', 'name company');
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found', data: null });
    }
    if (req.user.role === 'recruiter'
      && (!job.postedBy || String(job.postedBy._id) !== req.user.id)) {
      return res.status(403).json({ success: false, message: 'You can only view your own jobs', data: null });
    }
    if (req.user.role === 'student'
      && (!job.isApproved || job.isClosed || job.deadline <= new Date() || !isEligible(job, req.user))) {
      return res.status(404).json({ success: false, message: 'Job is unavailable', data: null });
    }
    return res.json({ success: true, message: 'Job retrieved successfully', data: { job } });
  } catch (error) {
    return next(error);
  }
}

async function create(req, res, next) {
  try {
    if (!validationResult(req).isEmpty()) {
      return invalidInput(req, res);
    }
    const job = await Job.create({
      ...req.body,
      postedBy: req.user.id,
      isApproved: false
    });
    return res.status(201).json({ success: true, message: 'Job submitted for approval', data: { job } });
  } catch (error) {
    return next(error);
  }
}

async function update(req, res, next) {
  try {
    if (!validationResult(req).isEmpty()) {
      return invalidInput(req, res);
    }
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found', data: null });
    }
    if (req.user.role === 'recruiter' && String(job.postedBy) !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only update your own jobs', data: null });
    }
    Object.assign(job, req.body);
    if (req.user.role === 'recruiter') {
      job.isApproved = false;
    }
    await job.save();
    return res.json({ success: true, message: 'Job updated successfully', data: { job } });
  } catch (error) {
    return next(error);
  }
}

async function remove(req, res, next) {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found', data: null });
    }
    if (req.user.role === 'recruiter' && String(job.postedBy) !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only delete your own jobs', data: null });
    }
    if (await Application.exists({ job: job.id })) {
      return res.status(409).json({ success: false, message: 'Jobs with applications cannot be deleted', data: null });
    }
    await job.deleteOne();
    return res.json({ success: true, message: 'Job deleted successfully', data: null });
  } catch (error) {
    return next(error);
  }
}

async function approve(req, res, next) {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found', data: null });
    }
    job.isApproved = true;
    await job.save();
    return res.json({ success: true, message: 'Job approved successfully', data: { job } });
  } catch (error) {
    return next(error);
  }
}

module.exports = { list, recommendations, getById, create, update, remove, approve };
