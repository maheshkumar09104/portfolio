const express = require('express');
const { login, logout, getMe, updateAccount, changePassword } = require('../controllers/authController');
const { protectAdmin } = require('../middleware/auth');
const { loginLimiter } = require('../middleware/rateLimiter');
const { validateBody } = require('../middleware/validate');
const { loginSchema, updateAccountSchema, changePasswordSchema } = require('../utils/schemas');

const router = express.Router();

// NO public registration endpoint exists in this system (single administrator only).
router.post('/login', loginLimiter, validateBody(loginSchema), login);
router.post('/logout', logout);

router.get('/me', protectAdmin, getMe);
router.patch('/account', protectAdmin, validateBody(updateAccountSchema), updateAccount);
router.patch('/password', protectAdmin, validateBody(changePasswordSchema), changePassword);

module.exports = router;
