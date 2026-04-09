const express = require('express');
const router = express.Router();
const {
    getMachines,
    createMachine,
    updateMachine,
    deleteMachine,
    startMaintenance,
    finishMaintenance,
    getMachineStats
} = require('../controllers/machineController');

const { protect, admin } = require('../middleware/authMiddleware');

// ===== Public (عرض الماكينات) =====
router.get('/', protect, getMachines);

// ===== Admin only =====
router.post('/', protect, admin, createMachine);
router.put('/:id', protect, admin, updateMachine);         // ✅ جديد
router.delete('/:id', protect, admin, deleteMachine);      // ✅ جديد
router.put('/:id/maintenance-start', protect, admin, startMaintenance);
router.put('/:id/maintenance-finish', protect, admin, finishMaintenance);
router.get('/stats/summary', protect, admin, getMachineStats);

module.exports = router;