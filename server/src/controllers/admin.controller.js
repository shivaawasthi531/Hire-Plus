const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');

async function stats(req, res, next) {
  try {
    const placedStudentIds = await Application.distinct('student', { status: 'selected' });
    const [
      users,
      students,
      placedStudents,
      recruiters,
      pendingRecruiters,
      blockedUsers,
      jobs,
      pendingJobs,
      applications,
      branchWise,
      companyWise
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'student', _id: { $in: placedStudentIds } }),
      User.countDocuments({ role: 'recruiter' }),
      User.countDocuments({ role: 'recruiter', isApproved: false }),
      User.countDocuments({ isBlocked: true }),
      Job.countDocuments(),
      Job.countDocuments({ isApproved: false }),
      Application.countDocuments(),
      User.aggregate([
        { $match: { role: 'student' } },
        {
          $group: {
            _id: { $ifNull: ['$branch', 'Unspecified'] },
            totalStudents: { $sum: 1 },
            placedStudents: { $sum: { $cond: [{ $in: ['$_id', placedStudentIds] }, 1, 0] } }
          }
        },
        {
          $project: {
            _id: 0,
            branch: '$_id',
            totalStudents: 1,
            placedStudents: 1,
            placementPercentage: {
              $cond: [
                { $gt: ['$totalStudents', 0] },
                { $multiply: [{ $divide: ['$placedStudents', '$totalStudents'] }, 100] },
                0
              ]
            }
          }
        },
        { $sort: { branch: 1 } }
      ]),
      Application.aggregate([
        { $match: { status: 'selected' } },
        {
          $lookup: {
            from: Job.collection.name,
            localField: 'job',
            foreignField: '_id',
            as: 'job'
          }
        },
        { $unwind: '$job' },
        {
          $group: {
            _id: { $ifNull: ['$job.company', 'Unspecified'] },
            placements: { $sum: 1 }
          }
        },
        { $project: { _id: 0, company: '$_id', placements: 1 } },
        { $sort: { placements: -1, company: 1 } }
      ])
    ]);
    const placementPercentage = students
      ? Number(((placedStudents / students) * 100).toFixed(1))
      : 0;
    return res.json({
      success: true,
      message: 'Admin statistics retrieved successfully',
      data: {
        stats: {
          users,
          students,
          totalStudents: students,
          placedStudents,
          placementPercentage,
          recruiters,
          pendingRecruiters,
          blockedUsers,
          jobs,
          pendingJobs,
          applications,
          branchWise,
          companyWise
        }
      }
    });
  } catch (error) {
    return next(error);
  }
}

async function approveRecruiter(req, res, next) {
  try {
    const recruiter = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'recruiter' },
      { $set: { isApproved: true } },
      { new: true, runValidators: true }
    );
    if (!recruiter) {
      return res.status(404).json({ success: false, message: 'Recruiter not found', data: null });
    }
    return res.json({ success: true, message: 'Recruiter approved successfully', data: { user: recruiter } });
  } catch (error) {
    return next(error);
  }
}

async function blockUser(req, res, next) {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ success: false, message: 'You cannot block your own account', data: null });
    }
    const user = await User.findById(req.params.id).select('+refreshTokenHash');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found', data: null });
    }
    user.isBlocked = req.body.isBlocked === undefined ? true : req.body.isBlocked;
    if (user.isBlocked) {
      user.refreshTokenHash = undefined;
    }
    await user.save();
    const publicUser = user.toObject();
    delete publicUser.refreshTokenHash;
    return res.json({
      success: true,
      message: user.isBlocked ? 'User blocked successfully' : 'User unblocked successfully',
      data: { user: publicUser }
    });
  } catch (error) {
    return next(error);
  }
}

async function listUsers(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const filter = {};
    if (req.query.role) {
      filter.role = req.query.role;
    }
    if (req.query.isBlocked !== undefined) {
      filter.isBlocked = req.query.isBlocked === 'true';
    }
    if (req.query.search) {
      const search = req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } }
      ];
    }
    const users = await User.find(filter)
      .select('-refreshTokenHash')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);
    return res.json({ success: true, message: 'Users retrieved successfully', data: { users } });
  } catch (error) {
    return next(error);
  }
}

module.exports = { stats, approveRecruiter, blockUser, listUsers };
