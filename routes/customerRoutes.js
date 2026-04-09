const express = require('express');
const router = express.Router();
const { protect, admin, staffOrAdmin } = require('../middleware/authMiddleware');
const { addCustomer, getCustomers, updateCustomer, deleteCustomer } = require('../controllers/customerController');

router.post('/', protect, admin, addCustomer);
router.get('/', protect, staffOrAdmin, getCustomers);
router.put('/:id', protect, admin, updateCustomer);      
router.delete('/:id', protect, admin, deleteCustomer);   

module.exports = router;