// routes/contractRoutes.js - Contract Routes
const express = require('express');
const router = express.Router();
const contractController = require('../controllers/contractController');
const { authMiddleware } = require('../config/auth');

// All contract routes require authentication
router.post('/generate', authMiddleware, contractController.generateContract);
router.get('/list', authMiddleware, contractController.getContracts);

module.exports = router;
