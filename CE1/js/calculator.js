const MAX_MONEY = 100_000_000;

const inr0 = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const inr2 = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const formatINR = (n) => inr0.format(Number(n) || 0);
export const formatINR2 = (n) => inr2.format(Number(n) || 0);
export const formatPercent = (n) => `${Number(n || 0).toFixed(2)}%`;

export function formatMonths(total) {
  const m = Number(total) || 0;
  const years = Math.floor(m / 12);
  const months = m % 12;
  const parts = [];
  if (years) parts.push(`${years} yr`);
  if (months || !years) parts.push(`${months} mo`);
  return parts.join(' ');
}

export function validateLoanInput(raw, prefix = '') {
  const errors = {};
  const principal = Number(raw.principal);
  const annualRate = Number(raw.annualRate);
  const months = Number(raw.months);
  const processingFeeType = raw.processingFeeType === 'flat' ? 'flat' : 'percent';
  const processingFee = raw.processingFee === '' ? 0 : Number(raw.processingFee);
  const otherCharges = raw.otherCharges === '' ? 0 : Number(raw.otherCharges);

  if (!Number.isFinite(principal) || principal < 1000 || principal > MAX_MONEY) {
    errors.principal = `${prefix}Loan amount must be between ₹1,000 and ₹10,00,00,000.`;
  }
  if (!Number.isFinite(annualRate) || annualRate < 0 || annualRate > 60) {
    errors.annualRate = `${prefix}Interest rate must be between 0% and 60%.`;
  }
  if (!Number.isInteger(months) || months < 1 || months > 120) {
    errors.months = `${prefix}Tenure must be a whole number from 1 to 120 months.`;
  }
  const maxFee = processingFeeType === 'percent' ? 10 : MAX_MONEY;
  if (!Number.isFinite(processingFee) || processingFee < 0 || processingFee > maxFee) {
    errors.processingFee = `${prefix}Processing fee must be between 0 and ${processingFeeType === 'percent' ? '10%' : '₹10 Cr'}.`;
  }
  if (!Number.isFinite(otherCharges) || otherCharges < 0 || otherCharges > MAX_MONEY) {
    errors.otherCharges = `${prefix}Other charges must be 0 or greater.`;
  }

  const loan = { principal, annualRate, months, processingFeeType, processingFee, otherCharges };
  if (Object.keys(errors).length === 0) {
    const upfront = (processingFeeType === 'flat' ? processingFee : (principal * processingFee) / 100) + otherCharges;
    if (upfront >= principal) {
      errors.otherCharges = `${prefix}Total upfront charges must be less than the loan amount.`;
    }
  }

  return { valid: Object.keys(errors).length === 0, errors, loan };
}

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

export function calculateLocalLoan(loan) {
  const r = loan.annualRate / 12 / 100;
  const emi = r === 0 ? loan.principal / loan.months : (loan.principal * r * Math.pow(1 + r, loan.months)) / (Math.pow(1 + r, loan.months) - 1);

  const upfrontFee = loan.processingFeeType === 'flat' ? loan.processingFee : (loan.principal * loan.processingFee) / 100;
  const upfrontCharges = upfrontFee + loan.otherCharges;
  const netDisbursed = loan.principal - upfrontCharges;

  const schedule = [];
  let balance = loan.principal;
  for (let month = 1; month <= loan.months && balance > 0.005; month += 1) {
    const interest = balance * r;
    let payment = emi;
    const owed = balance + interest;
    if (month === loan.months || payment > owed) payment = owed;
    const principalPaid = payment - interest;
    balance = Math.max(balance - principalPaid, 0);
    if (balance < 0.005) balance = 0;
    schedule.push({
      month,
      payment: round2(payment),
      interest: round2(interest),
      principal: round2(principalPaid),
      balance: round2(balance),
    });
  }

  const totalInterest = schedule.reduce((sum, row) => sum + row.interest, 0);
  const totalPayable = schedule.reduce((sum, row) => sum + row.payment, 0);
  const totalBorrowingCost = totalInterest + upfrontCharges;

  const pv = (rate) => schedule.reduce((sum, row, idx) => sum + row.payment / Math.pow(1 + rate, idx + 1), 0);
  let effectiveRate = 0;
  if (pv(0) > netDisbursed) {
    let low = 0;
    let high = 1;
    while (pv(high) > netDisbursed && high < 1000) high *= 2;
    for (let i = 0; i < 100; i += 1) {
      const mid = (low + high) / 2;
      if (pv(mid) > netDisbursed) low = mid;
      else high = mid;
    }
    effectiveRate = ((low + high) / 2) * 12 * 100;
  }

  return {
    emi: round2(emi),
    upfrontFee: round2(upfrontFee),
    upfrontCharges: round2(upfrontCharges),
    netDisbursed: round2(netDisbursed),
    totalInterest: round2(totalInterest),
    totalPayable: round2(totalPayable),
    totalBorrowingCost: round2(totalBorrowingCost),
    effectiveRate: round2(effectiveRate),
    months: schedule.length,
    schedule,
  };
}

export function compareLocalLoans(loanA, loanB) {
  const a = calculateLocalLoan(loanA);
  const b = calculateLocalLoan(loanB);
  const costDifference = round2(Math.abs(a.totalBorrowingCost - b.totalBorrowingCost));
  let winner = 'tie';
  if (costDifference >= 1) winner = a.totalBorrowingCost < b.totalBorrowingCost ? 'A' : 'B';

  const insights = [];
  if (winner === 'tie') {
    insights.push({ type: 'result', message: 'Both offers cost roughly the same overall.' });
  } else {
    insights.push({
      type: 'result',
      message: `Offer ${winner} is cheaper by ${formatINR(costDifference)} in total borrowing cost.`,
    });
  }
  insights.push({
    type: 'effective-rate',
    message: `Effective annual rate: Offer A is ${formatPercent(a.effectiveRate)} vs Offer B at ${formatPercent(b.effectiveRate)}.`,
  });
  return { a, b, winner, costDifference, insights };
}
