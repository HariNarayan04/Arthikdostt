const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

// All user routes require authentication
router.use(authMiddleware);

// Profile management
router.get('/profile', authController.getProfile);
router.put('/profile', authController.updateProfile);

// Preferences
router.put('/preferences', authController.updatePreferences);

// Settings - notification settings removed

module.exports = router;