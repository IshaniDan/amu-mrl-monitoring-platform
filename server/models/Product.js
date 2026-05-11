const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  productId: { type: String, required: true, unique: true },
  farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  farmerName: { type: String, required: true },
  animalType: {
    type: String,
    enum: ['cattle', 'buffalo', 'goat', 'sheep', 'poultry', 'pig', 'fish'],
    required: true
  },
  productType: {
    type: String,
    enum: ['milk', 'meat', 'eggs', 'poultry_meat', 'fish', 'honey'],
    required: true
  },
  antimicrobialUsed: { type: String, required: true },
  dosage: { type: String, required: true },
  dateOfAdministration: { type: Date, required: true },
  withdrawalPeriod: { type: Number, required: true, comment: 'in days' },
  withdrawalEndDate: { type: Date },
  labResultMRL: { type: Number, default: null },
  safeMRLThreshold: { type: Number, required: true },
  safetyStatus: {
    type: String,
    enum: ['pending', 'safe', 'unsafe'],
    default: 'pending'
  },
  safetyPercentage: { type: Number, default: null },
  region: { type: String, required: true },
  batchNumber: { type: String },
  notes: { type: String },
  labId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  labName: { type: String },
  testDate: { type: Date },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  verifiedAt: { type: Date },
  isBlocked: { type: Boolean, default: false }
}, { timestamps: true });

// Auto-compute safety status when lab result is provided
productSchema.pre('save', function (next) {
  if (this.dateOfAdministration && this.withdrawalPeriod) {
    const endDate = new Date(this.dateOfAdministration);
    endDate.setDate(endDate.getDate() + this.withdrawalPeriod);
    this.withdrawalEndDate = endDate;
  }

  if (this.labResultMRL !== null && this.labResultMRL !== undefined && this.safeMRLThreshold) {
    if (this.labResultMRL <= this.safeMRLThreshold) {
      this.safetyStatus = 'safe';
      this.isBlocked = false;
    } else {
      this.safetyStatus = 'unsafe';
      this.isBlocked = true;
    }
    this.safetyPercentage = Math.min(
      Math.round((this.safeMRLThreshold / Math.max(this.labResultMRL, 0.001)) * 100),
      100
    );
  }
  next();
});

productSchema.index({ safetyStatus: 1 });
productSchema.index({ region: 1 });
productSchema.index({ farmerId: 1 });
productSchema.index({ antimicrobialUsed: 1 });

module.exports = mongoose.model('Product', productSchema);
