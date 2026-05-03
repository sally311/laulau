// controllers/documentController.js - Document Management Controller
const crypto = require('crypto');
const fs = require('fs');
const Document = require('../models/Document');
const emailService = require('../services/emailService');
const pdfService = require('../services/pdfService');
const whatsappService = require('../services/whatsappService');

class DocumentController {
  constructor() {
    this.getAllDocuments = this.getAllDocuments.bind(this);
    this.getDocumentById = this.getDocumentById.bind(this);
    this.downloadDocument = this.downloadDocument.bind(this);
    this.downloadSharedDocument = this.downloadSharedDocument.bind(this);
    this.sendByEmail = this.sendByEmail.bind(this);
    this.sendByWhatsApp = this.sendByWhatsApp.bind(this);
    this.addSignature = this.addSignature.bind(this);
    this.deleteDocument = this.deleteDocument.bind(this);
  }

  async getAllDocuments(req, res) {
    try {
      const documents = await Document.find({ userId: req.userId }).sort({ createdAt: -1 });

      res.status(200).json({
        count: documents.length,
        documents,
      });
    } catch (error) {
      console.error('Get documents error:', error);
      res.status(500).json({ error: 'Failed to retrieve documents' });
    }
  }

  async getDocumentById(req, res) {
    try {
      const document = await this._findOwnedDocument(req.params.documentId, req.userId);
      if (!document) {
        return res.status(404).json({ error: 'Document introuvable.' });
      }

      res.status(200).json({ document });
    } catch (error) {
      console.error('Get document error:', error);
      res.status(500).json({ error: 'Failed to retrieve document' });
    }
  }

  async downloadDocument(req, res) {
    try {
      const document = await this._findOwnedDocument(req.params.documentId, req.userId);
      if (!document) {
        return res.status(404).json({ error: 'Document introuvable.' });
      }

      return this._streamPDF(res, document);
    } catch (error) {
      console.error('Download document error:', error);
      res.status(500).json({ error: 'Failed to download document' });
    }
  }

  async downloadSharedDocument(req, res) {
    try {
      const document = await Document.findOne({ shareToken: req.params.shareToken });
      if (!document) {
        return res.status(404).json({ error: 'Lien de partage invalide.' });
      }

      return this._streamPDF(res, document);
    } catch (error) {
      console.error('Shared download error:', error);
      res.status(500).json({ error: 'Failed to download shared document' });
    }
  }

  async sendByEmail(req, res) {
    try {
      const {
        documentId,
        recipientEmail,
        recipientName,
        recipient,
      } = req.body;

      const document = await this._findOwnedDocument(documentId, req.userId);
      if (!document) {
        return res.status(404).json({ error: 'Document introuvable.' });
      }

      await emailService.sendDocumentByEmail({
        recipientEmail: recipientEmail || recipient,
        documentPath: document.pdfPath,
        documentTitle: document.title,
        recipientName: recipientName || document.metadata?.clientName || 'Client',
      });

      document.isSent.email = true;
      document.metadata.status = 'sent';
      await document.save();

      res.status(200).json({ message: 'Document envoye par email avec succes.' });
    } catch (error) {
      console.error('Send by email error:', error);
      res.status(500).json({ error: error.message || 'Failed to send document' });
    }
  }

  async sendByWhatsApp(req, res) {
    try {
      const {
        documentId,
        recipientPhone,
        recipientName,
        downloadLink,
        recipient,
      } = req.body;

      const document = await this._findOwnedDocument(documentId, req.userId);
      if (!document) {
        return res.status(404).json({ error: 'Document introuvable.' });
      }

      const shareLink = downloadLink || await this._ensureShareLink(document);

      const whatsappResult = await whatsappService.sendDocumentViaWhatsApp({
        recipientPhone: recipientPhone || recipient,
        documentTitle: document.title,
        downloadLink: shareLink,
        recipientName: recipientName || document.metadata?.clientName || 'Client',
      });

      document.isSent.whatsapp = true;
      document.metadata.status = 'sent';
      await document.save();

      res.status(200).json({
        message: whatsappResult?.manual
          ? 'Twilio n est pas configure. Ouvrez le lien WhatsApp manuel pour envoyer le message.'
          : 'Document envoye via WhatsApp avec succes.',
        shareLink,
        manualWhatsAppUrl: whatsappResult?.manualWhatsAppUrl,
      });
    } catch (error) {
      console.error('Send by WhatsApp error:', error);
      res.status(500).json({ error: error.message || 'Failed to send document' });
    }
  }

  async addSignature(req, res) {
    try {
      const { documentId, signatureData, signerName, signature, name } = req.body;
      const document = await this._findOwnedDocument(documentId, req.userId);

      if (!document) {
        return res.status(404).json({ error: 'Document introuvable.' });
      }

      document.signatures.push({
        name: signerName || name || 'Signataire',
        date: new Date(),
        signatureData: signatureData || signature || '',
      });

      document.metadata.status = 'signed';
      document.pdfPath = await pdfService.generatePDF({
        title: document.title,
        content: document.content,
        fileName: `${document.type}_${document.number}_signed_${Date.now()}`,
        userId: req.userId,
        signatures: document.signatures,
      });

      await document.save();

      res.status(200).json({
        message: 'Signature ajoutee avec succes.',
        document,
      });
    } catch (error) {
      console.error('Add signature error:', error);
      res.status(500).json({ error: 'Failed to add signature' });
    }
  }

  async deleteDocument(req, res) {
    try {
      const document = await this._findOwnedDocument(req.params.documentId, req.userId);

      if (!document) {
        return res.status(404).json({ error: 'Document introuvable.' });
      }

      await Document.findByIdAndDelete(req.params.documentId);

      res.status(200).json({ message: 'Document supprime avec succes.' });
    } catch (error) {
      console.error('Delete document error:', error);
      res.status(500).json({ error: 'Failed to delete document' });
    }
  }

  async _findOwnedDocument(documentId, userId) {
    if (!documentId || !String(documentId).match(/^[a-f\d]{24}$/i)) {
      return null;
    }

    return Document.findOne({ _id: documentId, userId });
  }

  _streamPDF(res, document) {
    if (!document.pdfPath || !fs.existsSync(document.pdfPath)) {
      return res.status(404).json({ error: 'PDF file not found' });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${this._safeDownloadName(document.title)}.pdf"`);

    return fs.createReadStream(document.pdfPath).pipe(res);
  }

  async _ensureShareLink(document) {
    if (!document.shareToken) {
      document.shareToken = crypto.randomBytes(24).toString('hex');
      await document.save();
    }

    const baseUrl = process.env.PUBLIC_API_URL || `http://localhost:${process.env.PORT || 5000}/api`;
    return `${baseUrl}/documents/public/${document.shareToken}/download`;
  }

  _safeDownloadName(value) {
    return String(value || 'document').replace(/[<>:"/\\|?*\x00-\x1F]/g, '_').slice(0, 120);
  }
}

module.exports = new DocumentController();
