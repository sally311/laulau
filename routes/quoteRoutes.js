// routes/quoteRoutes.js - Quote/Devis Routes
const express = require('express');
const router = express.Router();
const quoteController = require('../controllers/quoteController');
const { authMiddleware } = require('../config/auth');

// All quote routes require authentication
router.post('/generate', authMiddleware, quoteController.generateQuote);
router.get('/list', authMiddleware, quoteController.getQuotes);

module.exports = router;
