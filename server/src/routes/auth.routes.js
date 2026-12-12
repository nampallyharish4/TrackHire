const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getMe,
} = require('../controllers/auth.controller');
const authMiddleware = require('../middleware/auth.middleware');
const validateMiddleware = require('../middleware/validate.middleware');
const { registerSchema, loginSchema } = require('../validators/auth.validator');

// POST /api/auth/register (201) - validate register schema
router.post('/register', validateMiddleware(registerSchema), register);

// POST /api/auth/login (200) - validate login schema
router.post('/login', validateMiddleware(loginSchema), login);

// GET /api/auth/me (protected, 200)
router.get('/me', authMiddleware, getMe);

module.exports = router;
