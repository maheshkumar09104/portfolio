const Resume = require('../models/Resume');
const { AppError } = require('../utils/AppError');
const { asyncHandler } = require('../utils/asyncHandler');
const { deleteMedia } = require('../services/mediaService');

const getPublicResume = asyncHandler(async (_req, res) => {
  const resume = await Resume.findOne({ isPublished: true, isActive: true })
    .sort({ updatedAt: -1 })
    .lean();
  res.status(200).json({
    success: true,
    data: resume || null,
  });
});

const getAdminResumes = asyncHandler(async (_req, res) => {
  const resumes = await Resume.find().sort({ isActive: -1, updatedAt: -1 }).lean();
  res.status(200).json({ success: true, data: resumes });
});

const createResume = asyncHandler(async (req, res) => {
  const payload = req.validatedBody;
  if (payload.isActive) {
    await Resume.updateMany({}, { $set: { isActive: false } });
  }
  const resume = await Resume.create(payload);
  res.status(201).json({
    success: true,
    message: 'Resume saved successfully.',
    data: resume,
  });
});

const updateResume = asyncHandler(async (req, res, next) => {
  const existing = await Resume.findById(req.params.id);
  if (!existing) {
    return next(new AppError('Resume not found.', 404));
  }

  const updates = req.validatedBody;
  if (updates.isActive) {
    await Resume.updateMany({ _id: { $ne: existing._id } }, { $set: { isActive: false } });
  }

  if (
    updates.file?.publicId &&
    existing.file?.publicId &&
    updates.file.publicId !== existing.file.publicId
  ) {
    deleteMedia(existing.file.publicId, existing.file.resourceType || 'raw').catch((err) => {
      console.warn('Could not delete old resume asset:', err.message);
    });
  }

  const resume = await Resume.findByIdAndUpdate(
    req.params.id,
    { $set: updates },
    { new: true, runValidators: true }
  );

  res.status(200).json({
    success: true,
    message: 'Resume updated successfully.',
    data: resume,
  });
});

const deleteResume = asyncHandler(async (req, res, next) => {
  const resume = await Resume.findByIdAndDelete(req.params.id);
  if (!resume) {
    return next(new AppError('Resume not found.', 404));
  }

  if (resume.file?.publicId) {
    deleteMedia(resume.file.publicId, resume.file.resourceType || 'raw').catch((err) => {
      console.warn('Could not delete resume from Cloudinary:', err.message);
    });
  }

  res.status(200).json({
    success: true,
    message: 'Resume deleted successfully.',
  });
});

module.exports = {
  getPublicResume,
  getAdminResumes,
  createResume,
  updateResume,
  deleteResume,
};
