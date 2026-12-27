const Certification = require('../models/Certification');
const { AppError } = require('../utils/AppError');
const { asyncHandler } = require('../utils/asyncHandler');
const { deleteMedia } = require('../services/mediaService');

const getPublicCertifications = asyncHandler(async (_req, res) => {
  const certs = await Certification.find({ isPublished: true })
    .sort({ order: 1, issueDate: -1, createdAt: -1 })
    .lean();
  res.status(200).json({ success: true, data: certs });
});

const getAdminCertifications = asyncHandler(async (_req, res) => {
  const certs = await Certification.find()
    .sort({ order: 1, issueDate: -1, createdAt: -1 })
    .lean();
  res.status(200).json({ success: true, data: certs });
});

const createCertification = asyncHandler(async (req, res) => {
  const cert = await Certification.create(req.validatedBody);
  res.status(201).json({
    success: true,
    message: 'Certification created successfully.',
    data: cert,
  });
});

const updateCertification = asyncHandler(async (req, res, next) => {
  const existing = await Certification.findById(req.params.id);
  if (!existing) {
    return next(new AppError('Certification not found.', 404));
  }

  const updates = req.validatedBody;
  if (
    updates.image !== undefined &&
    existing.image?.publicId &&
    existing.image.publicId !== (updates.image?.publicId || '')
  ) {
    deleteMedia(existing.image.publicId, 'image').catch((err) => {
      console.warn('Could not remove old certificate image:', err.message);
    });
  }

  const cert = await Certification.findByIdAndUpdate(
    req.params.id,
    { $set: updates },
    { new: true, runValidators: true }
  );

  res.status(200).json({
    success: true,
    message: 'Certification updated successfully.',
    data: cert,
  });
});

const deleteCertification = asyncHandler(async (req, res, next) => {
  const cert = await Certification.findByIdAndDelete(req.params.id);
  if (!cert) {
    return next(new AppError('Certification not found.', 404));
  }

  if (cert.image?.publicId) {
    deleteMedia(cert.image.publicId, 'image').catch((err) => {
      console.warn('Could not delete certificate image:', err.message);
    });
  }

  res.status(200).json({
    success: true,
    message: 'Certification deleted successfully.',
  });
});

module.exports = {
  getPublicCertifications,
  getAdminCertifications,
  createCertification,
  updateCertification,
  deleteCertification,
};
