const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const { env } = require('../config/env');
const { AppError } = require('../utils/AppError');
const { asyncHandler } = require('../utils/asyncHandler');

function signAdminToken(admin) {
  if (!env.jwtSecret) {
    throw new AppError('JWT_SECRET is not configured on the server.', 500);
  }
  return jwt.sign(
    {
      sub: admin._id.toString(),
      role: 'admin',
      tv: admin.tokenVersion || 0,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

function getCookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.cookieSameSite,
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  };
}

function extractToken(req) {
  const cookieToken = req.cookies?.[env.cookieName];
  if (cookieToken && typeof cookieToken === 'string') {
    return cookieToken;
  }

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) return bearer;
  }

  return null;
}

const protectAdmin = asyncHandler(async (req, _res, next) => {
  if (!env.jwtSecret) {
    return next(new AppError('Server authentication is not properly configured.', 500));
  }

  const token = extractToken(req);
  if (!token) {
    return next(new AppError('Authentication required. Please sign in as administrator.', 401));
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwtSecret);
  } catch {
    return next(new AppError('Invalid or expired session. Please sign in again.', 401));
  }

  if (!decoded?.sub || decoded.role !== 'admin') {
    return next(new AppError('Access denied. Administrator privileges required.', 403));
  }

  const admin = await Admin.findById(decoded.sub);
  if (!admin) {
    return next(new AppError('Administrator account no longer exists.', 401));
  }

  if ((admin.tokenVersion || 0) !== (decoded.tv ?? 0)) {
    return next(new AppError('Session has been revoked. Please sign in again.', 401));
  }

  req.admin = admin;
  next();
});

function enforceReadOnly(_req, res) {
  return res.status(405).json({
    success: false,
    message: 'Public endpoints are strictly read-only. Use authenticated admin routes to modify content.',
  });
}

module.exports = {
  signAdminToken,
  getCookieOptions,
  protectAdmin,
  enforceReadOnly,
};
