// routes/businessPlanRoutes.js - Business Plan Routes
const express = require('express');
const router = express.Router();
const businessPlanController = require('../controllers/businessPlanController');
const { authMiddleware } = require('../config/auth');

// All business plan routes require authentication
router.post('/generate', authMiddleware, businessPlanController.generateBusinessPlan);
router.get('/list', authMiddleware, businessPlanController.getBusinessPlans);

module.exports = router;
