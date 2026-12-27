const Skill = require('../models/Skill');
const { AppError } = require('../utils/AppError');
const { asyncHandler } = require('../utils/asyncHandler');

const getPublicSkills = asyncHandler(async (req, res) => {
  const filter = { isPublished: true };
  if (req.query.category && typeof req.query.category === 'string') {
    filter.category = req.query.category;
  }
  const skills = await Skill.find(filter).sort({ category: 1, order: 1, name: 1 }).lean();
  res.status(200).json({ success: true, data: skills });
});

const getAdminSkills = asyncHandler(async (_req, res) => {
  const skills = await Skill.find().sort({ category: 1, order: 1, name: 1 }).lean();
  res.status(200).json({ success: true, data: skills });
});

const createSkill = asyncHandler(async (req, res) => {
  const skill = await Skill.create(req.validatedBody);
  res.status(201).json({
    success: true,
    message: 'Skill created successfully.',
    data: skill,
  });
});

const updateSkill = asyncHandler(async (req, res, next) => {
  const skill = await Skill.findByIdAndUpdate(
    req.params.id,
    { $set: req.validatedBody },
    { new: true, runValidators: true }
  );
  if (!skill) {
    return next(new AppError('Skill not found.', 404));
  }
  res.status(200).json({
    success: true,
    message: 'Skill updated successfully.',
    data: skill,
  });
});

const deleteSkill = asyncHandler(async (req, res, next) => {
  const skill = await Skill.findByIdAndDelete(req.params.id);
  if (!skill) {
    return next(new AppError('Skill not found.', 404));
  }
  res.status(200).json({
    success: true,
    message: 'Skill deleted successfully.',
  });
});

module.exports = { getPublicSkills, getAdminSkills, createSkill, updateSkill, deleteSkill };
