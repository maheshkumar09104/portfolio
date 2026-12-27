const Project = require('../models/Project');
const { AppError } = require('../utils/AppError');
const { asyncHandler } = require('../utils/asyncHandler');
const { generateUniqueSlug } = require('../utils/slugify');
const { deleteMedia } = require('../services/mediaService');

const getPublicProjects = asyncHandler(async (req, res) => {
  const filter = { isPublished: true };
  if (req.query.status === 'Completed' || req.query.status === 'Deployed') {
    filter.status = req.query.status;
  }
  const projects = await Project.find(filter)
    .sort({ featured: -1, order: 1, createdAt: -1 })
    .lean();
  res.status(200).json({ success: true, data: projects });
});

const getPublicProjectBySlug = asyncHandler(async (req, res, next) => {
  const project = await Project.findOne({
    slug: String(req.params.slug || '').toLowerCase(),
    isPublished: true,
  }).lean();

  if (!project) {
    return next(new AppError('Project not found.', 404));
  }

  res.status(200).json({ success: true, data: project });
});

const getAdminProjects = asyncHandler(async (_req, res) => {
  const projects = await Project.find()
    .sort({ featured: -1, order: 1, createdAt: -1 })
    .lean();
  res.status(200).json({ success: true, data: projects });
});

const getAdminProjectById = asyncHandler(async (req, res, next) => {
  const project = await Project.findById(req.params.id).lean();
  if (!project) {
    return next(new AppError('Project not found.', 404));
  }
  res.status(200).json({ success: true, data: project });
});

const createProject = asyncHandler(async (req, res) => {
  const slug = await generateUniqueSlug(Project, req.validatedBody.title);
  const project = await Project.create({
    ...req.validatedBody,
    slug,
    author: req.admin._id,
  });

  res.status(201).json({
    success: true,
    message: 'Project created successfully.',
    data: project,
  });
});

const updateProject = asyncHandler(async (req, res, next) => {
  const existing = await Project.findById(req.params.id);
  if (!existing) {
    return next(new AppError('Project not found.', 404));
  }

  const updates = { ...req.validatedBody };
  if (updates.title && updates.title !== existing.title) {
    updates.slug = await generateUniqueSlug(Project, updates.title, existing._id);
  }

  // Clean up any removed Cloudinary screenshots
  if (Array.isArray(updates.screenshots)) {
    const newIds = new Set(updates.screenshots.map((s) => s.publicId).filter(Boolean));
    for (const oldShot of existing.screenshots || []) {
      if (oldShot.publicId && !newIds.has(oldShot.publicId)) {
        deleteMedia(oldShot.publicId, 'image').catch((err) => {
          console.warn('Could not remove screenshot from Cloudinary:', err.message);
        });
      }
    }
  }

  const project = await Project.findByIdAndUpdate(
    req.params.id,
    { $set: updates },
    { new: true, runValidators: true }
  );

  res.status(200).json({
    success: true,
    message: 'Project updated successfully.',
    data: project,
  });
});

const deleteProject = asyncHandler(async (req, res, next) => {
  const project = await Project.findByIdAndDelete(req.params.id);
  if (!project) {
    return next(new AppError('Project not found.', 404));
  }

  for (const shot of project.screenshots || []) {
    if (shot.publicId) {
      deleteMedia(shot.publicId, 'image').catch((err) => {
        console.warn('Could not delete project screenshot from Cloudinary:', err.message);
      });
    }
  }

  res.status(200).json({
    success: true,
    message: 'Project deleted successfully.',
  });
});

module.exports = {
  getPublicProjects,
  getPublicProjectBySlug,
  getAdminProjects,
  getAdminProjectById,
  createProject,
  updateProject,
  deleteProject,
};
