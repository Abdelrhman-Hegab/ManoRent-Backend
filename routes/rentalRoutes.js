const express = require('express');
const router = express.Router();

const { protect, admin, staffOrAdmin } = require('../middleware/authMiddleware');

const {
    createRental,
    getRentals,
    returnMachine,
    getFinancials,
    requestRental,
    getMyRentals,
    approveRental,
    rejectRental,
    deleteRental
} = require('../controllers/rentalController');

// ===== Customer =====
router.post('/request', protect, requestRental);
router.get('/my-rentals', protect, getMyRentals);

// ===== Staff + Admin =====
router.get('/', protect, staffOrAdmin, getRentals);
router.post('/', protect, staffOrAdmin, createRental);
router.put('/return/:id', protect, staffOrAdmin, returnMachine);
router.put('/approve/:id', protect, staffOrAdmin, approveRental);
router.put('/reject/:id', protect, staffOrAdmin, rejectRental);
router.delete('/:id', protect, admin, deleteRental);
// ===== Admin only =====
router.get('/financials/summary', protect, admin, getFinancials);

module.exports = router;