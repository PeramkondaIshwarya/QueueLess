// Creates (or updates) the admin account. Usage: npm run seed:admin
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

(async () => {
  try {
    await connectDB();
    const email = (process.env.ADMIN_EMAIL || 'admin@queueless.local').toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    if (!password || password.length < 6) throw new Error('Set ADMIN_PASSWORD (min 6 chars) in .env');

    const user = await User.findOne({ email });
    if (user) {
      user.role = 'admin';
      user.password = password; // re-hashed by the pre-save hook
      await user.save();
      console.log(`Updated existing user as admin: ${email}`);
    } else {
      await User.create({
        name: process.env.ADMIN_NAME || 'Queue Admin',
        email,
        password,
        role: 'admin',
      });
      console.log(`Admin created: ${email}`);
    }
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
