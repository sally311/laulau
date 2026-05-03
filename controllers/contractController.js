// controllers/contractController.js - Contract Generation Controller
const Document = require('../models/Document');
const aiService = require('../services/aiService');
const pdfService = require('../services/pdfService');
const paymentService = require('../services/paymentService');

class ContractController {
  /**
   * Generate Contract
   */
  async generateContract(req, res) {
    try {
      const {
        contractType,
        party1Name,
        party1Address,
        party1Phone,
        party2Name,
        party2Address,
        party2Phone,
        subject,
        description,
        duration,
        amount,
        specialConditions,
        country,
      } = req.body;

      // Validation
      if (!contractType || !party1Name || !party2Name || !subject) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      await paymentService.assertCanGenerate(req.userId, 'Contract', req.body.paymentId);

      // Generate contract content
      const contractContent = await aiService.generateContract({
        contractType,
        party1Name,
        party1Address,
        party2Name,
        party2Address,
        subject,
        description,
        duration,
        amount: Number(amount) || 0,
        country: country || 'Senegal',
        specialConditions,
      });

      // Generate PDF
      const pdfPath = await pdfService.generatePDF({
        title: `${contractType} - ${subject}`,
        content: contractContent,
        fileName: `Contract_${contractType}_${Date.now()}`,
        userId: req.userId,
      });

      // Save document
      const document = new Document({
        userId: req.userId,
        type: 'Contract',
        title: `${contractType} - ${subject}`,
        number: `CT-${Date.now()}`,
        content: contractContent,
        pdfPath: pdfPath,
        metadata: {
          clientName: party2Name,
          clientPhone: party2Phone,
          country: country || 'Senegal',
          amount: Number(amount) || 0,
          currency: 'XOF',
          status: 'generated',
        },
      });

      await document.save();
      await paymentService.markPaymentConsumed(req.body.paymentId);

      // Add to user's documents
      const User = require('../models/User');
      await User.findByIdAndUpdate(req.userId, { $push: { documents: document._id } });

      res.status(201).json({
        message: 'Contrat genere avec succes',
        document: {
          id: document._id.toString(),
          _id: document._id,
          title: document.title,
          type: document.type,
          number: document.number,
          content: contractContent,
          metadata: document.metadata,
          pdfPath: pdfPath,
          createdAt: document.createdAt,
        },
      });
    } catch (error) {
      console.error('Generate contract error:', error);
      if (error.statusCode === 402) {
        return res.status(402).json({ error: error.message, paymentRequired: error.paymentRequired });
      }
      res.status(500).json({ error: error.message || 'Failed to generate contract' });
    }
  }

  /**
   * Get user's contracts
   */
  async getContracts(req, res) {
    try {
      const documents = await Document.find({
        userId: req.userId,
        type: 'Contract',
      }).sort({ createdAt: -1 });

      res.status(200).json({
        count: documents.length,
        documents: documents,
      });
    } catch (error) {
      console.error('Get contracts error:', error);
      res.status(500).json({ error: 'Failed to retrieve contracts' });
    }
  }
}

module.exports = new ContractController();
