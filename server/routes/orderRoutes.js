const express = require('express');
const router = express.Router();
const { createOrder, getOrders, updateOrderStatus } = require('../controllers/orderController');
const { auth, admin } = require('../middleware/authMiddleware');

router.post('/', auth, createOrder);
router.get('/', auth, getOrders);
router.patch('/:id/status', auth, admin, updateOrderStatus);

module.exports = router;
