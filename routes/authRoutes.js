const express = require('express');
const router = express.Router();
const { registerUser, loginUser, registerAdmin, registerStaff } = require('../controllers/authController');

// Public
router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/register-admin', registerAdmin);
router.post('/register-staff', registerStaff); 

module.exports = router;