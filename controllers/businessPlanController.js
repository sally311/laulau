// controllers/businessPlanController.js - Business Plan Generation Controller
const Document = require('../models/Document');
const aiService = require('../services/aiService');
const pdfService = require('../services/pdfService');
const paymentService = require('../services/paymentService');

class BusinessPlanController {
  /**
   * Generate Business Plan
   */
  async generateBusinessPlan(req, res) {
    try {
      const {
        projectName,
        sector,
        country,
        city,
        entrepreneurName,
        entrepreneurPhone,
        summary,
        objectives,
        problematics,
        solution,
        targetMarket,
        competition,
        marketingStrategy,
        distribution,
        budget,
        fixedCosts,
        variableCosts,
        revenue,
      } = req.body;

      // Validate required fields
      if (!projectName || !sector || !entrepreneurName) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      await paymentService.assertCanGenerate(req.userId, 'BusinessPlan', req.body.paymentId);

      // Call AI service to generate content
      const businessPlanContent = await aiService.generateBusinessPlan({
        projectName,
        sector,
        country,
        city,
        entrepreneurName,
        entrepreneurPhone,
        summary,
        objectives,
        problematics,
        solution,
        targetMarket,
        competition,
        marketingStrategy,
        distribution,
        budget,
        fixedCosts,
        variableCosts,
        revenue,
      });

      // Generate PDF
      const pdfPath = await pdfService.generatePDF({
        title: `Business Plan: ${projectName}`,
        content: businessPlanContent,
        fileName: `BusinessPlan_${projectName}_${Date.now()}`,
        userId: req.userId,
      });

      // Save document to database
      const document = new Document({
        userId: req.userId,
        type: 'BusinessPlan',
        title: projectName,
        number: `BP-${Date.now()}`,
        content: businessPlanContent,
        pdfPath: pdfPath,
        metadata: {
          clientName: entrepreneurName,
          country: country,
          amount: Number(budget) || 0,
          currency: 'XOF',
          status: 'generated',
        },
      });

      await document.save();
      await paymentService.markPaymentConsumed(req.body.paymentId);

      // Add document to user's documents
      const User = require('../models/User');
      await User.findByIdAndUpdate(req.userId, { $push: { documents: document._id } });

      res.status(201).json({
        message: 'Business plan genere avec succes',
        document: {
          id: document._id.toString(),
          _id: document._id,
          title: document.title,
          type: document.type,
          number: document.number,
          content: businessPlanContent,
          pdfPath: pdfPath,
          metadata: document.metadata,
          createdAt: document.createdAt,
        },
      });
    } catch (error) {
      console.error('Generate business plan error:', error);
      if (error.statusCode === 402) {
        return res.status(402).json({ error: error.message, paymentRequired: error.paymentRequired });
      }
      res.status(500).json({ error: error.message || 'Failed to generate business plan' });
    }
  }

  /**
   * Get user's business plans
   */
  async getBusinessPlans(req, res) {
    try {
      const documents = await Document.find({
        userId: req.userId,
        type: 'BusinessPlan',
      }).sort({ createdAt: -1 });

      res.status(200).json({
        count: documents.length,
        documents: documents,
      });
    } catch (error) {
      console.error('Get business plans error:', error);
      res.status(500).json({ error: 'Failed to retrieve business plans' });
    }
  }
}

module.exports = new BusinessPlanController();
