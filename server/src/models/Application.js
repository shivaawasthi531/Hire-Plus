const mongoose = require('mongoose');

const applicationStatuses = ['applied', 'shortlisted', 'interview', 'selected', 'rejected'];
const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, enum: applicationStatuses, required: true },
    changedAt: { type: Date, default: Date.now },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    resumeFile: { type: String, required: true },
    status: { type: String, enum: applicationStatuses, default: 'applied' },
    statusHistory: { type: [statusHistorySchema], default: [] },
    appliedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

applicationSchema.index({ job: 1, student: 1 }, { unique: true });
applicationSchema.index({ student: 1, createdAt: -1 });

module.exports = mongoose.model('Application', applicationSchema);
