// =============================================================================
// LoanLens calculation engine
//
// Pure functions only: numbers in, numbers out. No Express, no database, no AI.
// That makes it easy to test, and it is the "source of truth" the future AI
// layer must read its figures from (the AI explains numbers, it never invents them).
//
// Model assumptions (shown to users in the UI as well):
//   * Fixed interest rate, reducing-balance, monthly repayments.
//   * Processing fee + other upfront charges are deducted from the amount you
//     receive (common for Indian personal loans), so you repay the full
//     principal but only receive principal minus charges.
// =============================================================================

/** Round to 2 decimals (paise). Only used for *display values*, never mid-calculation. */
export const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});
const formatInr = (n) => inr.format(Math.round(n));

/** Annual percentage (e.g. 12) -> monthly decimal rate (e.g. 0.01). */
export const monthlyRate = (annualRatePercent) => annualRatePercent / 12 / 100;

/**
 * EMI formula:  EMI = P * r * (1+r)^n / ((1+r)^n - 1)
 *   P = principal, r = monthly rate, n = number of months
 * When r = 0 the formula divides by zero, so the loan is simply P / n.
 */
export function calculateEmi(principal, annualRatePercent, months) {
  const r = monthlyRate(annualRatePercent);
  if (r === 0) return principal / months;
  const growth = Math.pow(1 + r, months);
  return (principal * r * growth) / (growth - 1);
}

/**
 * Month-by-month amortization schedule.
 * Each month: interest = balance * r, the rest of the payment reduces the balance.
 * `extraMonthly` is an optional additional payment that goes straight to principal.
 * Values are NOT rounded here so errors don't accumulate; callers round for display.
 */
export function buildSchedule({ principal, annualRate, months, extraMonthly = 0 }) {
  const r = monthlyRate(annualRate);
  const emi = calculateEmi(principal, annualRate, months);
  const rows = [];
  let balance = principal;

  // `month <= months` is a safety cap: the loop can never run forever.
  for (let month = 1; month <= months && balance > 0.005; month += 1) {
    const interest = balance * r;
    let payment = emi + extraMonthly;

    // Never pay more than what is owed. In the last scheduled month, clear any
    // tiny floating-point leftover as well.
    const owed = balance + interest;
    if (month === months || payment > owed) payment = owed;

    const principalPaid = payment - interest;
    balance = Math.max(balance - principalPaid, 0);
    if (balance < 0.005) balance = 0;

    rows.push({ month, payment, interest, principal: principalPaid, balance });
  }
  return rows;
}

/**
 * Effective annual rate (an IRR): the rate that makes the present value of all
 * payments equal to the money you actually received (principal minus upfront charges).
 * It rises above the advertised rate when fees exist, which is the whole point of LoanLens.
 * Solved by bisection (repeatedly halving a search range), no external libraries.
 * Returned as an annualised percentage = monthly IRR * 12 * 100.
 */
export function calculateEffectiveRate(netDisbursed, payments) {
  const presentValue = (i) =>
    payments.reduce((sum, p, idx) => sum + p / Math.pow(1 + i, idx + 1), 0);

  if (presentValue(0) <= netDisbursed) return 0;

  let low = 0;
  let high = 1; // 100% per month, grown below if that is still too low
  while (presentValue(high) > netDisbursed && high < 1000) high *= 2;

  for (let step = 0; step < 100; step += 1) {
    const mid = (low + high) / 2;
    if (presentValue(mid) > netDisbursed) low = mid;
    else high = mid;
  }
  return ((low + high) / 2) * 12 * 100;
}

/** Upfront fee in rupees from the form values (fee is either % of loan or a flat amount). */
export function upfrontFeeAmount({ principal, processingFeeType, processingFee }) {
  return processingFeeType === 'flat' ? processingFee : (principal * processingFee) / 100;
}

/**
 * Full analysis of one loan.
 * loan = { principal, annualRate, months, processingFeeType, processingFee, otherCharges }
 */
export function analyzeLoan(loan, extraMonthly = 0) {
  const { principal, annualRate, months, otherCharges = 0 } = loan;

  const upfrontFee = upfrontFeeAmount({
    principal,
    processingFeeType: loan.processingFeeType ?? 'percent',
    processingFee: loan.processingFee ?? 0,
  });
  const upfrontCharges = upfrontFee + otherCharges;
  const netDisbursed = principal - upfrontCharges;

  const emi = calculateEmi(principal, annualRate, months);
  const rows = buildSchedule({ principal, annualRate, months, extraMonthly });

  const totalInterest = rows.reduce((s, row) => s + row.interest, 0);
  const totalPayable = rows.reduce((s, row) => s + row.payment, 0);
  const totalBorrowingCost = totalInterest + upfrontCharges;
  const effectiveRate = calculateEffectiveRate(
    netDisbursed,
    rows.map((row) => row.payment),
  );

  return {
    emi: round2(emi),
    upfrontFee: round2(upfrontFee),
    upfrontCharges: round2(upfrontCharges),
    netDisbursed: round2(netDisbursed),
    totalInterest: round2(totalInterest),
    totalPayable: round2(totalPayable),
    totalBorrowingCost: round2(totalBorrowingCost),
    effectiveRate: round2(effectiveRate),
    months: rows.length, // actual months taken (fewer than `months` with prepayments)
    schedule: rows.map((row) => ({
      month: row.month,
      payment: round2(row.payment),
      interest: round2(row.interest),
      principal: round2(row.principal),
      balance: round2(row.balance),
    })),
  };
}

/**
 * Compare two loan offers on total borrowing cost.
 * Returns both analyses, the winner, and plain-language `insights` generated
 * by fixed rules (so the explanation always matches the numbers).
 */
export function compareLoans(loanA, loanB) {
  const a = analyzeLoan(loanA);
  const b = analyzeLoan(loanB);

  const difference = round2(Math.abs(a.totalBorrowingCost - b.totalBorrowingCost));
  let winner = 'tie';
  if (difference >= 1) winner = a.totalBorrowingCost < b.totalBorrowingCost ? 'A' : 'B';

  const insights = [];
  const label = (w) => `Offer ${w}`;
  const info = { A: { loan: loanA, res: a }, B: { loan: loanB, res: b } };

  if (winner === 'tie') {
    insights.push({
      type: 'result',
      message: 'Both offers cost about the same overall, so decide on EMI comfort and flexibility.',
    });
  } else {
    const loser = winner === 'A' ? 'B' : 'A';
    const W = info[winner];
    const L = info[loser];

    insights.push({
      type: 'result',
      message: `${label(winner)} is cheaper by ${formatInr(difference)} over the full loan (${formatInr(
        W.res.totalBorrowingCost,
      )} vs ${formatInr(L.res.totalBorrowingCost)} total borrowing cost).`,
    });

    // Rule 1: the lower *advertised* rate is not the cheaper loan.
    if (L.loan.annualRate < W.loan.annualRate) {
      const extraFees = L.res.upfrontCharges - W.res.upfrontCharges;
      const extraInterest = L.res.totalInterest - W.res.totalInterest;
      let reason;
      if (extraInterest <= 0 && extraFees > 0) {
        reason = `its extra upfront charges (${formatInr(extraFees)} more) outweigh its interest savings (${formatInr(
          -extraInterest,
        )}).`;
      } else {
        reason = `it still pays ${formatInr(extraInterest)} more interest, usually because of a longer tenure.`;
      }
      insights.push({
        type: 'hidden-cost',
        message: `${label(loser)} advertises the lower interest rate (${L.loan.annualRate}% vs ${W.loan.annualRate}%) but is not the cheaper loan: ${reason}`,
      });
    }

    // Rule 2: the lower EMI is not the cheaper loan.
    const lowerEmi = a.emi < b.emi ? 'A' : b.emi < a.emi ? 'B' : null;
    if (lowerEmi && lowerEmi !== winner) {
      const longer = info[lowerEmi].loan.months > info[winner].loan.months;
      insights.push({
        type: 'emi',
        message: `${label(lowerEmi)} has the lower monthly EMI (${formatInr(
          info[lowerEmi].res.emi,
        )} vs ${formatInr(info[winner].res.emi)}) but costs more overall${
          longer ? ', because you repay for more months' : ''
        }.`,
      });
    }
  }

  insights.push({
    type: 'effective-rate',
    message: `Including fees, the effective annual rate is ${a.effectiveRate}% for Offer A and ${b.effectiveRate}% for Offer B.`,
  });

  if (loanA.months !== loanB.months) {
    insights.push({
      type: 'tenure',
      message:
        'The offers have different tenures. A lower total cost is not always affordable, so check the EMI against your monthly budget too.',
    });
  }

  return { a, b, winner, costDifference: difference, insights };
}

/**
 * Prepayment simulator: baseline loan vs the same loan with a fixed extra monthly payment,
 * plus a small table of other extra amounts so users can compare strategies.
 */
export function simulatePrepayment(loan, extraMonthly) {
  const baseline = analyzeLoan(loan, 0);
  const withPrepayment = analyzeLoan(loan, extraMonthly);

  const amounts = [...new Set([0, 1000, 2500, 5000, 10000, extraMonthly])]
    .filter((x) => x >= 0)
    .sort((x, y) => x - y);

  const strategies = amounts.map((amount) => {
    const result = amount === extraMonthly ? withPrepayment : analyzeLoan(loan, amount);
    return {
      extraMonthly: amount,
      months: result.months,
      totalInterest: result.totalInterest,
      interestSaved: round2(baseline.totalInterest - result.totalInterest),
      monthsSaved: baseline.months - result.months,
    };
  });

  return {
    baseline,
    withPrepayment,
    interestSaved: round2(baseline.totalInterest - withPrepayment.totalInterest),
    monthsSaved: baseline.months - withPrepayment.months,
    strategies,
  };
}
