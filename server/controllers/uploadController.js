const { asyncHandler } = require('../utils/asyncHandler');
const { AppError } = require('../utils/AppError');
const { uploadImage, uploadResume, deleteMedia } = require('../services/mediaService');

const handleImageUpload = asyncHandler(async (req, res) => {
  const folder = req.body?.folder || 'general';
  const result = await uploadImage(req.file, folder);
  res.status(201).json({
    success: true,
    message: 'Image uploaded successfully.',
    data: result,
  });
});

const handleResumeUpload = asyncHandler(async (req, res) => {
  const result = await uploadResume(req.file);
  res.status(201).json({
    success: true,
    message: 'Resume uploaded successfully.',
    data: result,
  });
});

const handleMediaDelete = asyncHandler(async (req, res, next) => {
  const { publicId, resourceType = 'image' } = req.body || {};
  if (!publicId || typeof publicId !== 'string') {
    return next(new AppError('publicId is required to delete media.', 400));
  }
  const result = await deleteMedia(publicId, resourceType);
  res.status(200).json({
    success: true,
    message: 'Media deleted.',
    data: result,
  });
});

module.exports = { handleImageUpload, handleResumeUpload, handleMediaDelete };
