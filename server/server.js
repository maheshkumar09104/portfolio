const mongoose = require('mongoose');
const { app } = require('./app');
const { env } = require('./config/env');
const { connectDB } = require('./config/db');

let server;

async function startServer() {
  if (!env.jwtSecret) {
    console.error('FATAL: JWT_SECRET is not set in environment variables.');
    process.exit(1);
  }

  await connectDB();

  server = app.listen(env.port, () => {
    console.log(`Portfolio API running in ${env.nodeEnv} mode on port ${env.port}`);
    console.log(`Allowed CORS origins: ${env.clientOrigins.join(', ')}`);
    console.log(`Cloudinary uploads: ${env.isCloudinaryConfigured ? 'enabled' : 'not configured (URL fallback available)'}`);
  });
}

async function shutdown(signal) {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await mongoose.connection.close();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
