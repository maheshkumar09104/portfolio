const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');
const { env } = require('../config/env');
const { AppError } = require('../utils/AppError');
const { asyncHandler } = require('../utils/asyncHandler');
const { getCookieOptions, signAdminToken } = require('../middleware/auth');

const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.validatedBody;
  const normalizedEmail = email.toLowerCase().trim();

  const admin = await Admin.findOne({ email: normalizedEmail }).select('+passwordHash');
  // Constant-style response to prevent user enumeration
  if (!admin) {
    return next(new AppError('Invalid email or password.', 401));
  }

  const isMatch = await bcrypt.compare(password, admin.passwordHash);
  if (!isMatch) {
    return next(new AppError('Invalid email or password.', 401));
  }

  admin.lastLoginAt = new Date();
  await admin.save();

  const token = signAdminToken(admin);
  res.cookie(env.cookieName, token, getCookieOptions());

  res.status(200).json({
    success: true,
    message: 'Authenticated successfully.',
    token,
    admin: admin.toSafeObject(),
  });
});

const logout = asyncHandler(async (_req, res) => {
  res.clearCookie(env.cookieName, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.cookieSameSite,
    path: '/',
  });

  res.status(200).json({
    success: true,
    message: 'Signed out successfully.',
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    admin: req.admin.toSafeObject(),
  });
});

const updateAccount = asyncHandler(async (req, res) => {
  const { name } = req.validatedBody;
  req.admin.name = name;
  await req.admin.save();

  res.status(200).json({
    success: true,
    message: 'Account updated.',
    admin: req.admin.toSafeObject(),
  });
});

const changePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.validatedBody;
  const admin = await Admin.findById(req.admin._id).select('+passwordHash');

  if (!admin) {
    return next(new AppError('Admin account not found.', 404));
  }

  const isMatch = await bcrypt.compare(currentPassword, admin.passwordHash);
  if (!isMatch) {
    return next(new AppError('Current password is incorrect.', 401));
  }

  admin.passwordHash = await bcrypt.hash(newPassword, 12);
  admin.tokenVersion = (admin.tokenVersion || 0) + 1;
  await admin.save();

  // Issue a fresh token for the current session while invalidating all prior sessions
  const freshToken = signAdminToken(admin);
  res.cookie(env.cookieName, freshToken, getCookieOptions());

  res.status(200).json({
    success: true,
    message: 'Password changed successfully. Previous sessions have been revoked.',
    token: freshToken,
  });
});

module.exports = { login, logout, getMe, updateAccount, changePassword };
