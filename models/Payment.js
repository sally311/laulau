// models/Payment.js - Payment records for document generation access
const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    documentType: {
      type: String,
      enum: ['BusinessPlan', 'Invoice', 'Quote', 'Contract', 'Subscription'],
      required: true,
    },
    plan: {
      type: String,
      enum: ['one_time', 'monthly'],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: 'XOF',
    },
    provider: {
      type: String,
      default: 'stripe',
    },
    providerSessionId: String,
    providerPaymentId: String,
    checkoutUrl: String,
    status: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'cancelled', 'consumed'],
      default: 'pending',
    },
    consumedAt: Date,
    subscriptionEndsAt: Date,
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Payment', paymentSchema);
