const express = require('express');
const router = express.Router();
const {
  createApplication,
  getApplications,
  getApplicationById,
  updateApplication,
  deleteApplication,
  getApplicationStats,
} = require('../controllers/application.controller');
const authMiddleware = require('../middleware/auth.middleware');
const validateMiddleware = require('../middleware/validate.middleware');
const { createApplicationSchema, updateApplicationSchema } = require('../validators/application.validator');

// POST /api/applications (201) - validate create schema
router.post('/', authMiddleware, validateMiddleware(createApplicationSchema), createApplication);

// GET /api/applications (200) - validate query params with partial schema
router.get('/', authMiddleware, getApplications);

// GET /api/applications/stats (200) — MUST be BEFORE :id to avoid :id matching 'stats'
router.get('/stats', authMiddleware, getApplicationStats);

// GET /api/applications/:id (200) - get application by ID
router.get('/:id', authMiddleware, getApplicationById);

// PATCH /api/applications/:id (200) - validate update schema
router.patch('/:id', authMiddleware, validateMiddleware(updateApplicationSchema), updateApplication);

// DELETE /api/applications/:id (200)
router.delete('/:id', authMiddleware, deleteApplication);

module.exports = router;
