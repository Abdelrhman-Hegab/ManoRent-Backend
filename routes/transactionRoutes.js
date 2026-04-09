const express = require('express');
const router = express.Router();
const { getTransactions, createTransaction, deleteTransaction } = require('../controllers/transactionController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/', protect, admin, getTransactions);
router.post('/', protect, admin, createTransaction);
router.delete('/:id', protect, admin, deleteTransaction);

module.exports = router;