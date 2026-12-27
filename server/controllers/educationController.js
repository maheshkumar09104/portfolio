const Education = require('../models/Education');
const { AppError } = require('../utils/AppError');
const { asyncHandler } = require('../utils/asyncHandler');

const getPublicEducation = asyncHandler(async (_req, res) => {
  const items = await Education.find({ isPublished: true })
    .sort({ order: 1, year: -1, startDate: -1, createdAt: -1 })
    .lean();
  res.status(200).json({ success: true, data: items });
});

const getAdminEducation = asyncHandler(async (_req, res) => {
  const items = await Education.find()
    .sort({ order: 1, year: -1, startDate: -1, createdAt: -1 })
    .lean();
  res.status(200).json({ success: true, data: items });
});

const createEducation = asyncHandler(async (req, res) => {
  const item = await Education.create(req.validatedBody);
  res.status(201).json({
    success: true,
    message: 'Education entry created successfully.',
    data: item,
  });
});

const updateEducation = asyncHandler(async (req, res, next) => {
  const item = await Education.findByIdAndUpdate(
    req.params.id,
    { $set: req.validatedBody },
    { new: true, runValidators: true }
  );
  if (!item) {
    return next(new AppError('Education entry not found.', 404));
  }
  res.status(200).json({
    success: true,
    message: 'Education entry updated successfully.',
    data: item,
  });
});

const deleteEducation = asyncHandler(async (req, res, next) => {
  const item = await Education.findByIdAndDelete(req.params.id);
  if (!item) {
    return next(new AppError('Education entry not found.', 404));
  }
  res.status(200).json({
    success: true,
    message: 'Education entry deleted successfully.',
  });
});

module.exports = {
  getPublicEducation,
  getAdminEducation,
  createEducation,
  updateEducation,
  deleteEducation,
};
