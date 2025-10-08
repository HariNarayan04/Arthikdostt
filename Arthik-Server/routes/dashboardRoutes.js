const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const authMiddleware = require('../middleware/authMiddleware');

// All dashboard routes require authentication
router.use(authMiddleware);

// Dashboard statistics
router.get('/stats', dashboardController.getDashboardStats);

// Category statistics for charts
router.get('/category-stats', dashboardController.getCategoryStats);

// Monthly trend data
router.get('/monthly-trend', dashboardController.getMonthlyTrend);

// Complete dashboard data (all data in one call)
router.get('/complete', dashboardController.getCompleteDashboardData);

module.exports = router;