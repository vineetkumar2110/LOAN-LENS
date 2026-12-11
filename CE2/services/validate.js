// =============================================================================
// Input validation
//
// Never trust data from the browser: anyone can send any JSON to your API.
// Every request goes through these functions, which either return clean numbers
// or throw a 400 error listing what is wrong.
// =============================================================================
import { HttpError } from '../utils/httpError.js';

const MAX_MONEY = 100_000_000; // Rs 10 crore: a sanity limit, not a business rule

function readNumber(raw, field, label, { min, max, integer = false, optional = false }, errors) {
  if (raw === undefined || raw === null || raw === '') {
    if (optional) return 0;
    errors[field] = `${label} is required`;
    return undefined;
  }
  if (typeof raw !== 'number' && typeof raw !== 'string') {
    errors[field] = `${label} must be a number`;
    return undefined;
  }
  const n = Number(raw);
  if (!Number.isFinite(n)) {
    errors[field] = `${label} must be a number`;
    return undefined;
  }
  if (integer && !Number.isInteger(n)) {
    errors[field] = `${label} must be a whole number`;
    return undefined;
  }
  if (n < min || n > max) {
    errors[field] = `${label} must be between ${min} and ${max}`;
    return undefined;
  }
  return n;
}

function readLoan(raw, path, errors, who = '') {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    errors[path] = `${who}Loan details are required`;
    return undefined;
  }
  const at = (key) => `${path}.${key}`;

  const feeType = raw.processingFeeType ?? 'percent';
  if (feeType !== 'percent' && feeType !== 'flat') {
    errors[at('processingFeeType')] = `${who}Processing fee type must be "percent" or "flat"`;
  }

  const principal = readNumber(raw.principal, at('principal'), `${who}Loan amount`, { min: 1000, max: MAX_MONEY }, errors);
  const annualRate = readNumber(raw.annualRate, at('annualRate'), `${who}Interest rate`, { min: 0, max: 60 }, errors);
  const months = readNumber(raw.months, at('months'), `${who}Tenure (months)`, { min: 1, max: 120, integer: true }, errors);
  const processingFee = readNumber(
    raw.processingFee,
    at('processingFee'),
    `${who}Processing fee`,
    { min: 0, max: feeType === 'percent' ? 10 : MAX_MONEY, optional: true },
    errors,
  );
  const otherCharges = readNumber(raw.otherCharges, at('otherCharges'), `${who}Other charges`, { min: 0, max: MAX_MONEY, optional: true }, errors);

  if ([principal, annualRate, months, processingFee, otherCharges].includes(undefined)) return undefined;

  const upfront = (feeType === 'flat' ? processingFee : (principal * processingFee) / 100) + otherCharges;
  if (upfront >= principal) {
    errors[at('otherCharges')] = `${who}Upfront charges must be less than the loan amount`;
    return undefined;
  }

  // Return a fresh object with only known fields: unknown keys from the client are dropped.
  return { principal, annualRate, months, processingFeeType: feeType, processingFee, otherCharges };
}

function finish(errors) {
  if (Object.keys(errors).length > 0) {
    throw new HttpError(400, 'Please check your inputs', errors);
  }
}

export function parseEmiRequest(body) {
  const errors = {};
  const loan = readLoan(body?.loan, 'loan', errors);
  finish(errors);
  return { loan };
}

export function parseCompareRequest(body) {
  const errors = {};
  const loanA = readLoan(body?.loanA, 'loanA', errors, 'Offer A: ');
  const loanB = readLoan(body?.loanB, 'loanB', errors, 'Offer B: ');
  finish(errors);
  return { loanA, loanB };
}

export function parsePrepaymentRequest(body) {
  const errors = {};
  const loan = readLoan(body?.loan, 'loan', errors);
  const extraMonthly = readNumber(body?.extraMonthly, 'extraMonthly', 'Extra monthly payment', { min: 0, max: MAX_MONEY, optional: true }, errors);
  finish(errors);
  return { loan, extraMonthly };
}
