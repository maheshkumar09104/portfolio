const Profile = require('../models/Profile');
const { asyncHandler } = require('../utils/asyncHandler');
const { deleteMedia } = require('../services/mediaService');

const getPublicProfile = asyncHandler(async (_req, res) => {
  const profile = await Profile.findOne({ singletonKey: 'primary', isPublished: true }).lean();
  res.status(200).json({
    success: true,
    data: profile || null,
  });
});

const getAdminProfile = asyncHandler(async (_req, res) => {
  const profile = await Profile.findOne({ singletonKey: 'primary' }).lean();
  res.status(200).json({
    success: true,
    data: profile || null,
  });
});

const upsertProfile = asyncHandler(async (req, res) => {
  const existing = await Profile.findOne({ singletonKey: 'primary' });
  const payload = { ...req.validatedBody, singletonKey: 'primary' };

  // Clean up old Cloudinary avatar if replaced or removed
  const oldPublicId = existing?.avatar?.publicId;
  const newPublicId = payload.avatar?.publicId || '';
  if (oldPublicId && oldPublicId !== newPublicId) {
    deleteMedia(oldPublicId, 'image').catch((err) => {
      console.warn('Could not delete old avatar from Cloudinary:', err.message);
    });
  }

  const profile = await Profile.findOneAndUpdate(
    { singletonKey: 'primary' },
    { $set: payload },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );

  res.status(200).json({
    success: true,
    message: 'Profile saved successfully.',
    data: profile,
  });
});

module.exports = { getPublicProfile, getAdminProfile, upsertProfile };
