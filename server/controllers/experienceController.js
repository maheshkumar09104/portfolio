const Experience = require('../models/Experience');
const { AppError } = require('../utils/AppError');
const { asyncHandler } = require('../utils/asyncHandler');

const getPublicExperience = asyncHandler(async (_req, res) => {
  const items = await Experience.find({ isPublished: true })
    .sort({ order: 1, isCurrent: -1, startDate: -1 })
    .lean();
  res.status(200).json({ success: true, data: items });
});

const getAdminExperience = asyncHandler(async (_req, res) => {
  const items = await Experience.find()
    .sort({ order: 1, isCurrent: -1, startDate: -1 })
    .lean();
  res.status(200).json({ success: true, data: items });
});

const createExperience = asyncHandler(async (req, res) => {
  const item = await Experience.create(req.validatedBody);
  res.status(201).json({
    success: true,
    message: 'Experience entry created successfully.',
    data: item,
  });
});

const updateExperience = asyncHandler(async (req, res, next) => {
  const item = await Experience.findByIdAndUpdate(
    req.params.id,
    { $set: req.validatedBody },
    { new: true, runValidators: true }
  );
  if (!item) {
    return next(new AppError('Experience entry not found.', 404));
  }
  res.status(200).json({
    success: true,
    message: 'Experience entry updated successfully.',
    data: item,
  });
});

const deleteExperience = asyncHandler(async (req, res, next) => {
  const item = await Experience.findByIdAndDelete(req.params.id);
  if (!item) {
    return next(new AppError('Experience entry not found.', 404));
  }
  res.status(200).json({
    success: true,
    message: 'Experience entry deleted successfully.',
  });
});

module.exports = {
  getPublicExperience,
  getAdminExperience,
  createExperience,
  updateExperience,
  deleteExperience,
};
