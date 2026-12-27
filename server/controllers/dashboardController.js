const Profile = require('../models/Profile');
const Skill = require('../models/Skill');
const Project = require('../models/Project');
const Certification = require('../models/Certification');
const Experience = require('../models/Experience');
const Education = require('../models/Education');
const Resume = require('../models/Resume');
const { asyncHandler } = require('../utils/asyncHandler');

// Public: returns ONLY published portfolio data
const getPublicPortfolio = asyncHandler(async (_req, res) => {
  const [profile, skills, projects, certifications, experience, education, resume] =
    await Promise.all([
      Profile.findOne({ singletonKey: 'primary', isPublished: true }).lean(),
      Skill.find({ isPublished: true }).sort({ category: 1, order: 1, name: 1 }).lean(),
      Project.find({ isPublished: true }).sort({ featured: -1, order: 1, createdAt: -1 }).lean(),
      Certification.find({ isPublished: true }).sort({ order: 1, issueDate: -1, createdAt: -1 }).lean(),
      Experience.find({ isPublished: true }).sort({ order: 1, isCurrent: -1, startDate: -1 }).lean(),
      Education.find({ isPublished: true }).sort({ order: 1, year: -1, startDate: -1, createdAt: -1 }).lean(),
      Resume.findOne({ isPublished: true, isActive: true }).sort({ updatedAt: -1 }).lean(),
    ]);

  res.status(200).json({
    success: true,
    data: {
      profile: profile || null,
      skills,
      projects,
      certifications,
      experience,
      education,
      resume: resume || null,
    },
  });
});

// Admin: returns ALL data including drafts for private preview
const getPreviewPortfolio = asyncHandler(async (_req, res) => {
  const [profile, skills, projects, certifications, experience, education, resume] =
    await Promise.all([
      Profile.findOne({ singletonKey: 'primary' }).lean(),
      Skill.find().sort({ category: 1, order: 1, name: 1 }).lean(),
      Project.find().sort({ featured: -1, order: 1, createdAt: -1 }).lean(),
      Certification.find().sort({ order: 1, issueDate: -1, createdAt: -1 }).lean(),
      Experience.find().sort({ order: 1, isCurrent: -1, startDate: -1 }).lean(),
      Education.find().sort({ order: 1, year: -1, startDate: -1, createdAt: -1 }).lean(),
      Resume.findOne({ isActive: true }).sort({ updatedAt: -1 }).lean(),
    ]);

  res.status(200).json({
    success: true,
    data: {
      profile: profile || null,
      skills,
      projects,
      certifications,
      experience,
      education,
      resume: resume || null,
    },
  });
});

// Admin: KPI overview
const getAdminOverview = asyncHandler(async (_req, res) => {
  const [
    profile,
    projectsCount,
    publishedProjects,
    skillsCount,
    publishedSkills,
    certsCount,
    publishedCerts,
    expCount,
    publishedExp,
    eduCount,
    publishedEdu,
    activeResume,
    recentProjects,
  ] = await Promise.all([
    Profile.findOne({ singletonKey: 'primary' }).select('fullName isPublished updatedAt').lean(),
    Project.countDocuments(),
    Project.countDocuments({ isPublished: true }),
    Skill.countDocuments(),
    Skill.countDocuments({ isPublished: true }),
    Certification.countDocuments(),
    Certification.countDocuments({ isPublished: true }),
    Experience.countDocuments(),
    Experience.countDocuments({ isPublished: true }),
    Education.countDocuments(),
    Education.countDocuments({ isPublished: true }),
    Resume.findOne({ isActive: true }).select('title version isPublished updatedAt').lean(),
    Project.find()
      .sort({ updatedAt: -1 })
      .limit(5)
      .select('title status isPublished updatedAt')
      .lean(),
  ]);

  const totalDrafts =
    projectsCount -
    publishedProjects +
    (skillsCount - publishedSkills) +
    (certsCount - publishedCerts) +
    (expCount - publishedExp) +
    (eduCount - publishedEdu);

  res.status(200).json({
    success: true,
    data: {
      hasProfile: Boolean(profile?.fullName),
      activeResume: activeResume || null,
      counts: {
        projects: projectsCount,
        publishedProjects,
        skills: skillsCount,
        publishedSkills,
        certifications: certsCount,
        publishedCertifications: publishedCerts,
        experience: expCount,
        publishedExperience: publishedExp,
        education: eduCount,
        publishedEducation: publishedEdu,
        totalDrafts,
      },
      recentProjects,
    },
  });
});

module.exports = { getPublicPortfolio, getPreviewPortfolio, getAdminOverview };
