const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254
    },
    password: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ['admin', 'recruiter', 'student'],
      default: 'student',
      required: true
    },
    cgpa: { type: Number, min: 0, max: 10 },
    branch: { type: String, trim: true, maxlength: 100 },
    targetRole: { type: String, trim: true, maxlength: 100, default: '' },
    preferredLocation: { type: String, trim: true, maxlength: 150, default: '' },
    backlogs: { type: Number, min: 0, default: 0 },
    resume: { type: String, default: '' },
    company: { type: String, trim: true, maxlength: 150 },
    isApproved: { type: Boolean, default: false },
    isBlocked: { type: Boolean, default: false },
    refreshTokenHash: { type: String, select: false }
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) {
    return;
  }

  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model('User', userSchema);
