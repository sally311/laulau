// routes/paymentRoutes.js - Payment Routes
const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { authMiddleware } = require('../config/auth');

router.get('/config', authMiddleware, paymentController.getConfig);
router.post('/checkout', authMiddleware, paymentController.createCheckout);
router.get('/:paymentId/status', authMiddleware, paymentController.getStatus);

module.exports = router;
