const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });
const EMAIL_RE = /^\S+@\S+\.\S+$/;

// POST /api/auth/register - public registration always creates a customer.
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !String(name).trim()) throw new ApiError(400, 'Name is required');
  if (!email || !EMAIL_RE.test(email)) throw new ApiError(400, 'A valid email is required');
  if (!password || String(password).length < 6) {
    throw new ApiError(400, 'Password must be at least 6 characters');
  }

  if (await User.findOne({ email: String(email).toLowerCase() })) {
    throw new ApiError(409, 'An account with this email already exists');
  }
  const user = await User.create({ name, email, password, role: 'customer' });
  res.status(201).json({ success: true, token: signToken(user), user: publicUser(user) });
});

// POST /api/auth/login
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new ApiError(400, 'Email and password are required');

  const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    throw new ApiError(401, 'Incorrect email or password');
  }
  res.json({ success: true, token: signToken(user), user: publicUser(user) });
});

// GET /api/auth/me - restores the session from a stored token.
exports.me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: publicUser(req.user) });
});

exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;

  if (!currentPassword || !newPassword || !confirmPassword) {
    throw new ApiError(400, 'Current password, new password, and confirmation are required');
  }
  if (newPassword !== confirmPassword) {
    throw new ApiError(400, 'New passwords do not match');
  }
  if (String(newPassword).length < 6) {
    throw new ApiError(400, 'New password must be at least 6 characters');
  }
  if (newPassword === currentPassword) {
    throw new ApiError(400, 'New password must be different from the current password');
  }

  const user = await User.findById(req.user._id).select('+password');
  if (!user || !(await user.matchPassword(currentPassword))) {
    throw new ApiError(401, 'Current password is incorrect');
  }

  user.password = newPassword;
  await user.save();
  res.json({ success: true, message: 'Password changed successfully' });
});
