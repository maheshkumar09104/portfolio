const dns = require('dns');
const mongoose = require('mongoose');
const { env } = require('./env');

const FALLBACK_DNS_SERVERS = ['8.8.8.8', '1.1.1.1'];

async function connectDB() {
  if (!env.mongodbUri) {
    throw new Error(
      'MONGODB_URI is not set. Copy server/.env.example to server/.env and add your MongoDB Atlas connection string.'
    );
  }

  mongoose.set('strictQuery', true);

  const options = {
    autoIndex: !env.isProduction,
    serverSelectionTimeoutMS: 10000,
  };

  try {
    await mongoose.connect(env.mongodbUri, options);
  } catch (err) {
    // Windows / ISP DNS resolvers sometimes refuse Node's c-ares SRV lookups for mongodb+srv://
    const isSrvDnsError =
      env.mongodbUri.startsWith('mongodb+srv://') &&
      /querySrv|ECONNREFUSED|ENOTFOUND|ETIMEOUT/i.test(err.message || '');

    if (!isSrvDnsError) {
      throw err;
    }

    console.warn(
      `SRV DNS lookup failed (${err.message}). Retrying with public DNS (${FALLBACK_DNS_SERVERS.join(', ')})...`
    );
    dns.setServers(FALLBACK_DNS_SERVERS);
    await mongoose.connect(env.mongodbUri, options);
  }

  console.log(`MongoDB connected: ${mongoose.connection.host}`);
  return mongoose.connection;
}

module.exports = { connectDB };
