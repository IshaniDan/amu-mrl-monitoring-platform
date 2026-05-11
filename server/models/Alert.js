const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  productId: { type: String, required: true },
  productRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  type: {
    type: String,
    enum: ['unsafe_product', 'repeated_violation', 'withdrawal_active', 'high_risk'],
    required: true
  },
  message: { type: String, required: true },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  recipientRole: {
    type: String,
    enum: ['farmer', 'lab', 'authority', 'admin', 'all'],
    default: 'authority'
  },
  isRead: { type: Boolean, default: false },
  farmerName: { type: String },
  region: { type: String },
  antimicrobial: { type: String }
}, { timestamps: true });

alertSchema.index({ recipientRole: 1, isRead: 1 });
alertSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Alert', alertSchema);
