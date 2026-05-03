// routes/documentRoutes.js - Document Management Routes
const express = require('express');
const router = express.Router();
const documentController = require('../controllers/documentController');
const { authMiddleware } = require('../config/auth');

// Public shared download route
router.get('/public/:shareToken/download', documentController.downloadSharedDocument);

// All routes below require authentication
router.get('/list', authMiddleware, documentController.getAllDocuments);
router.post('/send-email', authMiddleware, documentController.sendByEmail);
router.post('/send-whatsapp', authMiddleware, documentController.sendByWhatsApp);
router.post('/add-signature', authMiddleware, documentController.addSignature);
router.get('/:documentId/download', authMiddleware, documentController.downloadDocument);
router.get('/:documentId', authMiddleware, documentController.getDocumentById);
router.delete('/:documentId', authMiddleware, documentController.deleteDocument);

module.exports = router;
