const express = require('express');
const router = express.Router();
const {
    getMaintenances, createMaintenance,
    updateMaintenance, deleteMaintenance
} = require('../controllers/maintenanceController');
const { protect, admin, staffOrAdmin } = require('../middleware/authMiddleware');

router.get('/', protect, staffOrAdmin, getMaintenances);
router.post('/', protect, admin, createMaintenance);
router.put('/:id', protect, admin, updateMaintenance);
router.delete('/:id', protect, admin, deleteMaintenance);

module.exports = router;