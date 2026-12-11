import mongoose from 'mongoose';
import Loan from '../models/Loan.js';
import { analyzeLoan } from '../engine/loanMath.js';
import { parseEmiRequest } from '../services/validate.js';
import { HttpError } from '../utils/httpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const MAX_RECORDS = 100;

const toDto = (doc) => ({
  id: doc._id,
  label: doc.label,
  lender: doc.lender,
  principal: doc.principal,
  annualRate: doc.annualRate,
  months: doc.months,
  processingFeeType: doc.processingFeeType,
  processingFee: doc.processingFee,
  otherCharges: doc.otherCharges,
  emi: doc.emi,
  upfrontCharges: doc.upfrontCharges,
  netDisbursed: doc.netDisbursed,
  totalInterest: doc.totalInterest,
  totalPayable: doc.totalPayable,
  totalBorrowingCost: doc.totalBorrowingCost,
  effectiveRate: doc.effectiveRate,
  createdAt: doc.createdAt,
  updatedAt: doc.updatedAt,
});

function buildLoanPayload(body) {
  const errors = {};
  const label = typeof body?.label === 'string' ? body.label.trim() : '';
  const lender = typeof body?.lender === 'string' ? body.lender.trim() : '';

  if (label.length < 2 || label.length > 80) {
    errors.label = 'Loan label must be 2 to 80 characters';
  }
  if (lender.length > 60) {
    errors.lender = 'Lender name must be 60 characters or fewer';
  }

  // Allow either nested `{ label, loan: { ... } }` or flat `{ label, principal, annualRate, ... }`.
  const loanSource = body?.loan ?? body;
  let parsed;
  try {
    parsed = parseEmiRequest({ loan: loanSource });
  } catch (err) {
    if (err instanceof HttpError && err.details) {
      Object.assign(errors, err.details);
    } else {
      throw err;
    }
  }

  if (Object.keys(errors).length > 0) {
    throw new HttpError(400, 'Please check your loan details', errors);
  }

  const analysis = analyzeLoan(parsed.loan);
  return {
    label,
    lender,
    ...parsed.loan,
    emi: analysis.emi,
    upfrontCharges: analysis.upfrontCharges,
    netDisbursed: analysis.netDisbursed,
    totalInterest: analysis.totalInterest,
    totalPayable: analysis.totalPayable,
    totalBorrowingCost: analysis.totalBorrowingCost,
    effectiveRate: analysis.effectiveRate,
  };
}

export const listLoans = asyncHandler(async (req, res) => {
  const items = await Loan.find().sort({ createdAt: -1 }).limit(MAX_RECORDS).lean();
  res.json({ loans: items.map(toDto) });
});

export const getLoanById = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, 'Invalid loan id');
  const item = await Loan.findById(req.params.id).lean();
  if (!item) throw new HttpError(404, 'Loan record not found');
  res.json({ loan: toDto(item) });
});

export const createLoan = asyncHandler(async (req, res) => {
  const payload = buildLoanPayload(req.body);
  const created = await Loan.create(payload);
  res.status(201).json({ loan: toDto(created) });
});

export const updateLoan = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, 'Invalid loan id');
  const existing = await Loan.findById(req.params.id);
  if (!existing) throw new HttpError(404, 'Loan record not found');

  const merged = {
    label: req.body?.label ?? existing.label,
    lender: req.body?.lender ?? existing.lender,
    principal: req.body?.loan?.principal ?? req.body?.principal ?? existing.principal,
    annualRate: req.body?.loan?.annualRate ?? req.body?.annualRate ?? existing.annualRate,
    months: req.body?.loan?.months ?? req.body?.months ?? existing.months,
    processingFeeType: req.body?.loan?.processingFeeType ?? req.body?.processingFeeType ?? existing.processingFeeType,
    processingFee: req.body?.loan?.processingFee ?? req.body?.processingFee ?? existing.processingFee,
    otherCharges: req.body?.loan?.otherCharges ?? req.body?.otherCharges ?? existing.otherCharges,
  };

  const payload = buildLoanPayload(merged);
  Object.assign(existing, payload);
  await existing.save();

  res.json({ loan: toDto(existing) });
});

export const deleteLoan = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, 'Invalid loan id');
  const removed = await Loan.findByIdAndDelete(req.params.id);
  if (!removed) throw new HttpError(404, 'Loan record not found');
  res.json({ ok: true });
});
