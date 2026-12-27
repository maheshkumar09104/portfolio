const express = require('express');
const { enforceReadOnly } = require('../middleware/auth');
const { getPublicPortfolio } = require('../controllers/dashboardController');
const { getPublicProfile } = require('../controllers/profileController');
const { getPublicSkills } = require('../controllers/skillController');
const { getPublicProjects, getPublicProjectBySlug } = require('../controllers/projectController');
const { getPublicCertifications } = require('../controllers/certificationController');
const { getPublicExperience } = require('../controllers/experienceController');
const { getPublicEducation } = require('../controllers/educationController');
const { getPublicResume } = require('../controllers/resumeController');

const router = express.Router();

// Strictly read-only public routes (return published items only)
router.route('/portfolio').get(getPublicPortfolio).all(enforceReadOnly);
router.route('/profile').get(getPublicProfile).all(enforceReadOnly);
router.route('/skills').get(getPublicSkills).all(enforceReadOnly);
router.route('/projects').get(getPublicProjects).all(enforceReadOnly);
router.route('/projects/:slug').get(getPublicProjectBySlug).all(enforceReadOnly);
router.route('/certifications').get(getPublicCertifications).all(enforceReadOnly);
router.route('/experience').get(getPublicExperience).all(enforceReadOnly);
router.route('/education').get(getPublicEducation).all(enforceReadOnly);
router.route('/resume').get(getPublicResume).all(enforceReadOnly);

module.exports = router;
