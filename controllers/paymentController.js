// controllers/paymentController.js - Payment checkout endpoints
const User = require('../models/User');
const paymentService = require('../services/paymentService');

class PaymentController {
  getConfig(req, res) {
    res.status(200).json(paymentService.getPublicConfig());
  }

  async createCheckout(req, res) {
    try {
      const { documentType, plan, returnUrl } = req.body;

      if (!returnUrl || !/^https?:\/\//.test(returnUrl)) {
        return res.status(400).json({ error: 'URL de retour invalide.' });
      }

      if (plan !== 'monthly' && !['Invoice', 'Quote', 'BusinessPlan', 'Contract'].includes(documentType)) {
        return res.status(400).json({ error: 'Type de document invalide.' });
      }

      const user = await User.findById(req.userId);
      const payment = await paymentService.createCheckout({
        userId: req.userId,
        documentType,
        plan,
        returnUrl,
        customer: {
          email: user?.email,
          name: user ? `${user.firstName} ${user.lastName}` : '',
          phone: user?.phone,
        },
      });

      res.status(201).json({
        paymentId: payment._id,
        checkoutUrl: payment.checkoutUrl,
        status: payment.status,
        amount: payment.amount,
        currency: payment.currency,
      });
    } catch (error) {
      console.error('Create checkout error:', error);
      res.status(500).json({ error: error.message || 'Impossible de creer le paiement.' });
    }
  }

  async getStatus(req, res) {
    try {
      const payment = await paymentService.getPaymentForUser(req.userId, req.params.paymentId);
      if (!payment) {
        return res.status(404).json({ error: 'Paiement introuvable.' });
      }

      res.status(200).json({
        paymentId: payment._id,
        status: payment.status,
        plan: payment.plan,
        documentType: payment.documentType,
        amount: payment.amount,
        currency: payment.currency,
        subscriptionEndsAt: payment.subscriptionEndsAt,
      });
    } catch (error) {
      console.error('Payment status error:', error);
      res.status(500).json({ error: error.message || 'Impossible de verifier le paiement.' });
    }
  }
}

module.exports = new PaymentController();
