/* eslint-disable no-console */
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { env } = require('../config/env');
const { connectDB } = require('../config/db');
const Admin = require('../models/Admin');

async function seedAdmin() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  const name = (process.env.ADMIN_NAME || 'Portfolio Admin').trim();
  const shouldUpdate = process.argv.includes('--update');

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Set a valid ADMIN_EMAIL in server/.env before running seed:admin.');
  }

  if (!password || password.length < 10) {
    throw new Error(
      'Set ADMIN_PASSWORD (minimum 10 characters) in server/.env before running seed:admin.'
    );
  }

  if (password.includes('ReplaceWithStrongPassword')) {
    throw new Error('Please replace the placeholder ADMIN_PASSWORD in server/.env with a strong secret.');
  }

  await connectDB();

  const existingAdmin = await Admin.findOne({ singletonKey: 'primary_admin' });
  const passwordHash = await bcrypt.hash(password, 12);

  if (existingAdmin) {
    if (!shouldUpdate) {
      console.log('Single administrator account already exists:', existingAdmin.email);
      console.log('To rotate the password or email, run: npm run seed:admin -- --update');
      return;
    }

    existingAdmin.name = name;
    existingAdmin.email = email;
    existingAdmin.passwordHash = passwordHash;
    existingAdmin.tokenVersion = (existingAdmin.tokenVersion || 0) + 1;
    await existingAdmin.save();
    console.log('Administrator credentials updated and previous sessions revoked:', existingAdmin.email);
    return;
  }

  const admin = await Admin.create({
    name,
    email,
    passwordHash,
    role: 'admin',
    singletonKey: 'primary_admin',
  });

  console.log('Single administrator account created successfully:', admin.email);
  console.log('Remember to remove ADMIN_PASSWORD from server/.env or keep server/.env strictly private.');
}

seedAdmin()
  .catch((err) => {
    console.error('Admin seed failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
  });
