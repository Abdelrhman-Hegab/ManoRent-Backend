const express = require('express');
const router = express.Router();
const { getDashboardSummary, getReports } = require('../controllers/dashboardController');
const { protect, admin, staffOrAdmin } = require('../middleware/authMiddleware');

router.get('/reports', protect, admin, getReports);

// Dashboard = Admin only
router.get('/summary', protect, staffOrAdmin, getDashboardSummary);


module.exports = router;