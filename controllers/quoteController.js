// controllers/quoteController.js - Quote/Devis Generation Controller
const Document = require('../models/Document');
const aiService = require('../services/aiService');
const pdfService = require('../services/pdfService');
const paymentService = require('../services/paymentService');

class QuoteController {
  /**
   * Generate Quote
   */
  async generateQuote(req, res) {
    try {
      const {
        quoteNumber,
        date,
        issuerName,
        issuerEmail,
        issuerPhone,
        clientName,
        clientEmail,
        clientPhone,
        projectDescription,
        amount,
        validity,
        paymentTerms,
        deliveryTime,
        country,
      } = req.body;

      // Validation
      if (!quoteNumber || !issuerName || !clientName || !projectDescription || !amount) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      await paymentService.assertCanGenerate(req.userId, 'Quote', req.body.paymentId);

      // Generate quote content
      const quoteContent = await aiService.generateQuote({
        quoteNumber,
        date,
        issuerName,
        clientName,
        projectDescription,
        amount: Number(amount) || 0,
        validity: validity || 30,
        paymentTerms,
        deliveryTime,
      });

      // Generate PDF
      const pdfPath = await pdfService.generatePDF({
        title: `Devis ${quoteNumber}`,
        content: quoteContent,
        fileName: `Quote_${quoteNumber}_${Date.now()}`,
        userId: req.userId,
      });

      // Save document
      const document = new Document({
        userId: req.userId,
        type: 'Quote',
        title: `Quote ${quoteNumber}`,
        number: quoteNumber,
        content: quoteContent,
        pdfPath: pdfPath,
        metadata: {
          clientName: clientName,
          clientEmail: clientEmail,
          clientPhone: clientPhone,
          amount: Number(amount) || 0,
          currency: 'XOF',
          country: country || 'Senegal',
          status: 'generated',
        },
      });

      await document.save();
      await paymentService.markPaymentConsumed(req.body.paymentId);

      // Add to user's documents
      const User = require('../models/User');
      await User.findByIdAndUpdate(req.userId, { $push: { documents: document._id } });

      res.status(201).json({
        message: 'Devis genere avec succes',
        document: {
          id: document._id.toString(),
          _id: document._id,
          title: document.title,
          type: document.type,
          number: document.number,
          quoteNumber: quoteNumber,
          content: quoteContent,
          metadata: document.metadata,
          amount: Number(amount) || 0,
          pdfPath: pdfPath,
          createdAt: document.createdAt,
        },
      });
    } catch (error) {
      console.error('Generate quote error:', error);
      if (error.statusCode === 402) {
        return res.status(402).json({ error: error.message, paymentRequired: error.paymentRequired });
      }
      res.status(500).json({ error: error.message || 'Failed to generate quote' });
    }
  }

  /**
   * Get user's quotes
   */
  async getQuotes(req, res) {
    try {
      const documents = await Document.find({
        userId: req.userId,
        type: 'Quote',
      }).sort({ createdAt: -1 });

      res.status(200).json({
        count: documents.length,
        documents: documents,
      });
    } catch (error) {
      console.error('Get quotes error:', error);
      res.status(500).json({ error: 'Failed to retrieve quotes' });
    }
  }
}

module.exports = new QuoteController();
