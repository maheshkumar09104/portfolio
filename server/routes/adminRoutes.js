const express = require('express');
const { protectAdmin } = require('../middleware/auth');
const { adminWriteLimiter } = require('../middleware/rateLimiter');
const { validateBody, validateObjectId } = require('../middleware/validate');
const { uploadImageMiddleware, uploadResumeMiddleware } = require('../middleware/upload');
const { getAdminOverview, getPreviewPortfolio } = require('../controllers/dashboardController');
const { getAdminProfile, upsertProfile } = require('../controllers/profileController');
const {
  getAdminSkills,
  createSkill,
  updateSkill,
  deleteSkill,
} = require('../controllers/skillController');
const {
  getAdminProjects,
  getAdminProjectById,
  createProject,
  updateProject,
  deleteProject,
} = require('../controllers/projectController');
const {
  getAdminCertifications,
  createCertification,
  updateCertification,
  deleteCertification,
} = require('../controllers/certificationController');
const {
  getAdminExperience,
  createExperience,
  updateExperience,
  deleteExperience,
} = require('../controllers/experienceController');
const {
  getAdminEducation,
  createEducation,
  updateEducation,
  deleteEducation,
} = require('../controllers/educationController');
const {
  getAdminResumes,
  createResume,
  updateResume,
  deleteResume,
} = require('../controllers/resumeController');
const {
  handleImageUpload,
  handleResumeUpload,
  handleMediaDelete,
} = require('../controllers/uploadController');
const {
  profileSchema,
  skillCreateSchema,
  skillUpdateSchema,
  projectCreateSchema,
  projectUpdateSchema,
  certificationCreateSchema,
  certificationUpdateSchema,
  experienceCreateSchema,
  experienceUpdateSchema,
  educationCreateSchema,
  educationUpdateSchema,
  resumeCreateSchema,
  resumeUpdateSchema,
} = require('../utils/schemas');

const router = express.Router();

// Every single route below requires verified single-admin authentication
router.use(protectAdmin);
router.use(adminWriteLimiter);

// Overview & Draft Preview
router.get('/overview', getAdminOverview);
router.get('/preview', getPreviewPortfolio);

// Profile
router.route('/profile').get(getAdminProfile).put(validateBody(profileSchema), upsertProfile);

// Skills
router
  .route('/skills')
  .get(getAdminSkills)
  .post(validateBody(skillCreateSchema), createSkill);
router
  .route('/skills/:id')
  .put(validateObjectId('id'), validateBody(skillUpdateSchema), updateSkill)
  .patch(validateObjectId('id'), validateBody(skillUpdateSchema), updateSkill)
  .delete(validateObjectId('id'), deleteSkill);

// Projects
router
  .route('/projects')
  .get(getAdminProjects)
  .post(validateBody(projectCreateSchema), createProject);
router
  .route('/projects/:id')
  .get(validateObjectId('id'), getAdminProjectById)
  .put(validateObjectId('id'), validateBody(projectUpdateSchema), updateProject)
  .patch(validateObjectId('id'), validateBody(projectUpdateSchema), updateProject)
  .delete(validateObjectId('id'), deleteProject);

// Certifications
router
  .route('/certifications')
  .get(getAdminCertifications)
  .post(validateBody(certificationCreateSchema), createCertification);
router
  .route('/certifications/:id')
  .put(validateObjectId('id'), validateBody(certificationUpdateSchema), updateCertification)
  .patch(validateObjectId('id'), validateBody(certificationUpdateSchema), updateCertification)
  .delete(validateObjectId('id'), deleteCertification);

// Experience
router
  .route('/experience')
  .get(getAdminExperience)
  .post(validateBody(experienceCreateSchema), createExperience);
router
  .route('/experience/:id')
  .put(validateObjectId('id'), validateBody(experienceUpdateSchema), updateExperience)
  .patch(validateObjectId('id'), validateBody(experienceUpdateSchema), updateExperience)
  .delete(validateObjectId('id'), deleteExperience);

// Education
router
  .route('/education')
  .get(getAdminEducation)
  .post(validateBody(educationCreateSchema), createEducation);
router
  .route('/education/:id')
  .put(validateObjectId('id'), validateBody(educationUpdateSchema), updateEducation)
  .patch(validateObjectId('id'), validateBody(educationUpdateSchema), updateEducation)
  .delete(validateObjectId('id'), deleteEducation);

// Resume
router
  .route('/resume')
  .get(getAdminResumes)
  .post(validateBody(resumeCreateSchema), createResume);
router
  .route('/resume/:id')
  .put(validateObjectId('id'), validateBody(resumeUpdateSchema), updateResume)
  .patch(validateObjectId('id'), validateBody(resumeUpdateSchema), updateResume)
  .delete(validateObjectId('id'), deleteResume);

// Media uploads (Cloudinary)
router.post('/upload/image', uploadImageMiddleware.single('file'), handleImageUpload);
router.post('/upload/resume', uploadResumeMiddleware.single('file'), handleResumeUpload);
router.delete('/upload', handleMediaDelete);

module.exports = router;
