// controllers/invoiceController.js - Invoice Generation Controller
const Document = require('../models/Document');
const aiService = require('../services/aiService');
const pdfService = require('../services/pdfService');
const paymentService = require('../services/paymentService');

class InvoiceController {
  /**
   * Generate Invoice
   */
  async generateInvoice(req, res) {
    try {
      const {
        invoiceNumber,
        date,
        issuerName,
        issuerEmail,
        issuerPhone,
        clientName,
        clientEmail,
        clientPhone,
        country,
        details,
        services = [],
        amountHT,
        tva,
        paymentTerms,
      } = req.body;

      // Validation
      if (!invoiceNumber || !issuerName || !clientName) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      await paymentService.assertCanGenerate(req.userId, 'Invoice', req.body.paymentId);

      // Calculate totals
      const normalizedServices = Array.isArray(services) ? services : [];
      const calculatedAmountHT = normalizedServices.reduce((sum, service) => {
        return sum + (Number(service.quantity || 0) * Number(service.price || service.unitPrice || 0));
      }, 0);
      const subtotal = Number(amountHT) || calculatedAmountHT;
      const tvaRate = Number(tva) || 18;
      const tvaAmount = subtotal * (tvaRate / 100);
      const totalTTC = subtotal + tvaAmount;
      const detailsText = details || normalizedServices
        .map((service) => {
          const quantity = Number(service.quantity || 0);
          const price = Number(service.price || service.unitPrice || 0);
          return `${service.description || 'Prestation'} - ${quantity} x ${price} XOF = ${quantity * price} XOF`;
        })
        .join('\n') || 'Prestation';

      // Generate invoice content
      const invoiceContent = await aiService.generateInvoice({
        invoiceNumber,
        date,
        issuerName,
        clientName,
        details: detailsText,
        amountHT: subtotal,
        tva: tvaRate,
        totalTTC,
        paymentTerms,
      });

      // Generate PDF
      const pdfPath = await pdfService.generatePDF({
        title: `Facture ${invoiceNumber}`,
        content: invoiceContent,
        fileName: `Invoice_${invoiceNumber}_${Date.now()}`,
        userId: req.userId,
      });

      // Save document
      const document = new Document({
        userId: req.userId,
        type: 'Invoice',
        title: `Invoice ${invoiceNumber}`,
        number: invoiceNumber,
        content: invoiceContent,
        pdfPath: pdfPath,
        metadata: {
          clientName: clientName,
          clientEmail: clientEmail,
          clientPhone: clientPhone,
          amount: totalTTC,
          currency: 'XOF', // West African CFA Franc (default for Senegal/Ivory Coast)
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
        message: 'Facture generee avec succes',
        document: {
          id: document._id.toString(),
          _id: document._id,
          title: document.title,
          type: document.type,
          number: document.number,
          invoiceNumber: invoiceNumber,
          content: invoiceContent,
          metadata: document.metadata,
          amountHT: subtotal,
          tva: tvaRate,
          tvaAmount,
          totalTTC: totalTTC,
          pdfPath: pdfPath,
          createdAt: document.createdAt,
        },
      });
    } catch (error) {
      console.error('Generate invoice error:', error);
      if (error.statusCode === 402) {
        return res.status(402).json({ error: error.message, paymentRequired: error.paymentRequired });
      }
      res.status(500).json({ error: error.message || 'Failed to generate invoice' });
    }
  }

  /**
   * Get user's invoices
   */
  async getInvoices(req, res) {
    try {
      const documents = await Document.find({
        userId: req.userId,
        type: 'Invoice',
      }).sort({ createdAt: -1 });

      res.status(200).json({
        count: documents.length,
        documents: documents,
      });
    } catch (error) {
      console.error('Get invoices error:', error);
      res.status(500).json({ error: 'Failed to retrieve invoices' });
    }
  }
}

module.exports = new InvoiceController();
