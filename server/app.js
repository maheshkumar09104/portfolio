const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const { env } = require('./config/env');
const { apiLimiter } = require('./middleware/rateLimiter');
const { sanitizeRequest } = require('./middleware/validate');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const routes = require('./routes');

const app = express();

// Trust proxy for accurate client IP behind Render / Vercel reverse proxies
app.set('trust proxy', 1);

// Security HTTP headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// Strict CORS configuration locked to allowed origins
app.use(
  cors({
    origin(origin, callback) {
      // Allow server-to-server / curl / health checks with no Origin header
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, '');
      if (env.clientOrigins.includes(normalized)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} is not allowed by CORS policy.`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  })
);

// Request parsing & sanitization
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));
app.use(cookieParser());
app.use(sanitizeRequest);

// Request logging (skip noise during test runs)
if (env.nodeEnv !== 'test') {
  app.use(morgan(env.isProduction ? 'combined' : 'dev'));
}

// API rate limiting & routes
app.use('/api', apiLimiter, routes);

// Root info endpoint
app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    name: 'Personal Portfolio API',
    health: '/api/health',
  });
});

// 404 & centralized error handler
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = { app };
