const fs = require('fs');
const path = require('path');
const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');
const { uploadDirectory } = require('../middleware/uploadResume');
const { validationResult } = require('express-validator');

const applicationStatuses = ['applied', 'shortlisted', 'interview', 'selected', 'rejected'];

function invalidInput(req, res) {
  const errors = validationResult(req);
  return res.status(400).json({
    success: false,
    message: 'Validation failed',
    data: errors.array().map(({ path, msg }) => ({ field: path, message: msg }))
  });
}

function eligible(job, student) {
  const eligibility = job.eligibility || {};
  return (student.cgpa || 0) >= (eligibility.minCgpa || 0)
    && (student.backlogs || 0) <= (eligibility.maxBacklogs == null ? Infinity : eligibility.maxBacklogs)
    && (!eligibility.branches.length || eligibility.branches.includes(student.branch));
}

async function create(req, res, next) {
  try {
    if (!validationResult(req).isEmpty()) {
      return invalidInput(req, res);
    }
    const student = await User.findById(req.user.id);
    const job = await Job.findById(req.body.jobId);
    if (!job || !job.isApproved || job.isClosed || job.deadline <= new Date()) {
      return res.status(404).json({ success: false, message: 'Job is unavailable', data: null });
    }
    if (!eligible(job, student)) {
      return res.status(403).json({ success: false, message: 'You do not meet this job’s eligibility requirements', data: null });
    }
    if (!student.resume) {
      return res.status(400).json({ success: false, message: 'Upload a resume before applying', data: null });
    }
    if (await Application.exists({ job: job.id, student: student.id })) {
      return res.status(409).json({ success: false, message: 'You have already applied to this job', data: null });
    }
    const application = await Application.create({
      job: job.id,
      student: student.id,
      resumeFile: student.resume,
      statusHistory: [{ status: 'applied', changedBy: student.id }]
    });
    return res.status(201).json({ success: true, message: 'Application submitted successfully', data: { application } });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'You have already applied to this job', data: null });
    }
    return next(error);
  }
}

async function mine(req, res, next) {
  try {
    const applications = await Application.find({ student: req.user.id })
      .populate('job', 'title company location type package deadline isApproved isClosed postedBy')
      .sort({ createdAt: -1 });
    return res.json({ success: true, message: 'Applications retrieved successfully', data: { applications } });
  } catch (error) {
    return next(error);
  }
}

async function forJob(req, res, next) {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found', data: null });
    }
    if (req.user.role === 'recruiter' && String(job.postedBy) !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only view applicants for your own jobs', data: null });
    }
    const applications = await Application.find({ job: job.id })
      .populate('student', 'name email cgpa branch backlogs')
      .populate('job', 'title company location type package')
      .sort({ createdAt: -1 });
    return res.json({ success: true, message: 'Applicants retrieved successfully', data: { applications } });
  } catch (error) {
    return next(error);
  }
}

async function updateStatus(req, res, next) {
  try {
    if (!validationResult(req).isEmpty()) {
      return invalidInput(req, res);
    }
    if (!applicationStatuses.includes(req.body.status)) {
      return res.status(400).json({ success: false, message: 'Invalid application status', data: null });
    }
    const application = await Application.findById(req.params.id).populate('job', 'postedBy');
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found', data: null });
    }
    if (req.user.role === 'recruiter' && String(application.job.postedBy) !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only update applicants for your own jobs', data: null });
    }
    if (application.status !== req.body.status) {
      application.status = req.body.status;
      application.statusHistory.push({ status: req.body.status, changedBy: req.user.id });
      await application.save();
    }
    return res.json({ success: true, message: 'Application status updated successfully', data: { application } });
  } catch (error) {
    return next(error);
  }
}

async function remove(req, res, next) {
  try {
    const application = await Application.findById(req.params.id).populate('job', 'postedBy');
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found', data: null });
    }
    const isOwner = String(application.student) === req.user.id;
    if (req.user.role !== 'admin' && !isOwner) {
      return res.status(403).json({ success: false, message: 'You cannot delete this application', data: null });
    }
    await application.deleteOne();
    return res.json({ success: true, message: 'Application deleted successfully', data: null });
  } catch (error) {
    return next(error);
  }
}

async function downloadResume(req, res, next) {
  try {
    const application = await Application.findById(req.params.id).populate('job', 'postedBy');
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found', data: null });
    }
    const isApplicant = String(application.student) === req.user.id;
    const isRecruiterOwner = req.user.role === 'recruiter'
      && String(application.job.postedBy) === req.user.id;
    if (req.user.role !== 'admin' && !isApplicant && !isRecruiterOwner) {
      return res.status(403).json({ success: false, message: 'You cannot access this resume', data: null });
    }
    const filename = path.basename(application.resumeFile || '');
    if (!filename || filename !== application.resumeFile || !/^[a-f\d]{48}\.pdf$/i.test(filename)) {
      return res.status(404).json({ success: false, message: 'Resume not found', data: null });
    }
    const filePath = path.join(uploadDirectory, filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: 'Resume not found', data: null });
    }
    return res.download(filePath, `resume-${application.id}.pdf`, (error) => {
      if (error && !res.headersSent) {
        next(error);
      }
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { create, mine, forJob, updateStatus, remove, downloadResume };
