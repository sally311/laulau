// routes/invoiceRoutes.js - Invoice Routes
const express = require('express');
const router = express.Router();
const invoiceController = require('../controllers/invoiceController');
const { authMiddleware } = require('../config/auth');

// All invoice routes require authentication
router.post('/generate', authMiddleware, invoiceController.generateInvoice);
router.get('/list', authMiddleware, invoiceController.getInvoices);

module.exports = router;
