// The "service" layer connects validation to the calculation engine.
// Routes call these; these call validate.js and loanMath.js. Each returns the
// cleaned inputs too, so the client can show/save exactly what was calculated.
import { analyzeLoan, compareLoans, simulatePrepayment } from '../engine/loanMath.js';
import { parseEmiRequest, parseCompareRequest, parsePrepaymentRequest } from './validate.js';

export function runEmi(body) {
  const inputs = parseEmiRequest(body);
  return { inputs, result: analyzeLoan(inputs.loan) };
}

export function runCompare(body) {
  const inputs = parseCompareRequest(body);
  return { inputs, result: compareLoans(inputs.loanA, inputs.loanB) };
}

export function runPrepayment(body) {
  const inputs = parsePrepaymentRequest(body);
  return { inputs, result: simulatePrepayment(inputs.loan, inputs.extraMonthly) };
}

// What kinds of scenario can be saved, and the short summary we store beside each one.
// Summaries are computed on the server so a user can't save made-up numbers.
export const scenarioTypes = {
  emi: {
    run: runEmi,
    summarize: (r) => ({ emi: r.emi, totalBorrowingCost: r.totalBorrowingCost, effectiveRate: r.effectiveRate }),
  },
  compare: {
    run: runCompare,
    summarize: (r) => ({ winner: r.winner, costDifference: r.costDifference }),
  },
  prepayment: {
    run: runPrepayment,
    summarize: (r) => ({ interestSaved: r.interestSaved, monthsSaved: r.monthsSaved }),
  },
};
