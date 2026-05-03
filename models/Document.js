// models/Document.js - Document Schema for Storing Generated Documents
const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: ['BusinessPlan', 'Invoice', 'Quote', 'Contract'],
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    number: {
      type: String,
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    metadata: {
      clientName: String,
      clientEmail: String,
      clientPhone: String,
      amount: Number,
      currency: String,
      country: String,
      status: {
        type: String,
        enum: ['draft', 'generated', 'signed', 'sent'],
        default: 'generated',
      },
    },
    pdfPath: {
      type: String,
      default: null,
    },
    shareToken: {
      type: String,
      unique: true,
      sparse: true,
    },
    signatures: [
      {
        name: String,
        date: Date,
        signatureData: String, // Base64 encoded signature
      },
    ],
    isSent: {
      email: { type: Boolean, default: false },
      whatsapp: { type: Boolean, default: false },
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Document', documentSchema);
