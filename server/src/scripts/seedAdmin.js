require('dotenv').config();

const mongoose = require('mongoose');
const User = require('../models/User');
const connectDB = require('../config/db');

async function seedAdmin() {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) {
    throw new Error('Set ADMIN_NAME, ADMIN_EMAIL, and an ADMIN_PASSWORD of at least 12 characters');
  }

  await connectDB();
  const email = ADMIN_EMAIL.toLowerCase();
  const existing = await User.findOne({ email });
  if (existing) {
    throw new Error('An account already exists for ADMIN_EMAIL; refusing to alter it');
  }

  await User.create({
    name: ADMIN_NAME,
    email,
    password: ADMIN_PASSWORD,
    role: 'admin',
    isApproved: true
  });
  console.log(`Admin account created for ${email}`);
}

seedAdmin()
  .catch((error) => {
    console.error('Unable to seed admin:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
