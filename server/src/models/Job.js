const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    description: { type: String, required: true, trim: true, maxlength: 20000 },
    company: { type: String, required: true, trim: true, maxlength: 150 },
    package: { type: String, trim: true, maxlength: 100, default: '' },
    location: { type: String, required: true, trim: true, maxlength: 150 },
    type: {
      type: String,
      enum: ['full-time', 'part-time', 'internship', 'contract'],
      required: true
    },
    eligibility: {
      minCgpa: { type: Number, min: 0, max: 10, default: 0 },
      branches: [{ type: String, trim: true, maxlength: 100 }],
      maxBacklogs: { type: Number, min: 0, default: 0 }
    },
    deadline: { type: Date, required: true },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isApproved: { type: Boolean, default: false },
    isClosed: { type: Boolean, default: false }
  },
  { timestamps: true }
);

jobSchema.index({ isApproved: 1, isClosed: 1, deadline: 1 });
jobSchema.index({ postedBy: 1, createdAt: -1 });

module.exports = mongoose.model('Job', jobSchema);
