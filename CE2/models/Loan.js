import mongoose from 'mongoose';

const loanSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    lender: { type: String, trim: true, maxlength: 60, default: '' },
    principal: { type: Number, required: true, min: 1000, max: 100_000_000 },
    annualRate: { type: Number, required: true, min: 0, max: 60 },
    months: { type: Number, required: true, min: 1, max: 120 },
    processingFeeType: { type: String, enum: ['percent', 'flat'], default: 'percent' },
    processingFee: { type: Number, default: 0, min: 0 },
    otherCharges: { type: Number, default: 0, min: 0 },
    emi: { type: Number, required: true },
    upfrontCharges: { type: Number, required: true },
    netDisbursed: { type: Number, required: true },
    totalInterest: { type: Number, required: true },
    totalPayable: { type: Number, required: true },
    totalBorrowingCost: { type: Number, required: true },
    effectiveRate: { type: Number, required: true },
  },
  { timestamps: true },
);

loanSchema.index({ createdAt: -1 });

export default mongoose.model('Loan', loanSchema);
