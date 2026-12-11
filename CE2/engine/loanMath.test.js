// Run with:  npm test      (uses Node's built-in test runner, no extra packages)
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateEmi,
  buildSchedule,
  analyzeLoan,
  compareLoans,
  simulatePrepayment,
} from './loanMath.js';

const near = (actual, expected, tolerance = 0.01) =>
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `expected ${actual} to be within ${tolerance} of ${expected}`,
  );

const baseLoan = {
  principal: 100000,
  annualRate: 12,
  months: 12,
  processingFeeType: 'percent',
  processingFee: 0,
  otherCharges: 0,
};

test('EMI matches the textbook value (1 lakh, 12%, 12 months = 8884.88)', () => {
  near(calculateEmi(100000, 12, 12), 8884.88);
});

test('zero-interest loan splits principal evenly', () => {
  assert.equal(calculateEmi(12000, 0, 12), 1000);
});

test('schedule has one row per month and ends at zero balance', () => {
  const rows = buildSchedule({ principal: 500000, annualRate: 13.5, months: 36 });
  assert.equal(rows.length, 36);
  assert.equal(rows.at(-1).balance, 0);
});

test('principal repaid across the schedule equals the loan amount', () => {
  const rows = buildSchedule({ principal: 250000, annualRate: 11, months: 24 });
  near(rows.reduce((s, r) => s + r.principal, 0), 250000, 0.01);
});

test('with no fees, effective rate equals the advertised rate', () => {
  const result = analyzeLoan(baseLoan);
  near(result.effectiveRate, 12, 0.01);
  near(result.totalInterest, 6618.55, 0.05);
  assert.equal(result.totalBorrowingCost, result.totalInterest);
});

test('fees raise total cost and the effective rate', () => {
  const withFee = analyzeLoan({ ...baseLoan, processingFee: 2, otherCharges: 500 });
  assert.equal(withFee.upfrontCharges, 2500);
  assert.equal(withFee.netDisbursed, 97500);
  assert.ok(withFee.effectiveRate > 12);
  near(withFee.totalBorrowingCost, withFee.totalInterest + 2500, 0.01);
});

test('flat processing fee is used as-is', () => {
  const result = analyzeLoan({ ...baseLoan, processingFeeType: 'flat', processingFee: 1500 });
  assert.equal(result.upfrontFee, 1500);
});

test('comparison: lower advertised rate can still lose because of fees', () => {
  const offerA = { ...baseLoan, annualRate: 12, processingFee: 0 };
  const offerB = { ...baseLoan, annualRate: 11.5, processingFee: 5 };
  const result = compareLoans(offerA, offerB);
  assert.equal(result.winner, 'A');
  assert.ok(result.insights.some((i) => i.type === 'hidden-cost'));
});

test('comparison: identical offers are a tie', () => {
  assert.equal(compareLoans(baseLoan, baseLoan).winner, 'tie');
});

test('prepayment saves interest and shortens the loan', () => {
  const loan = { ...baseLoan, principal: 500000, months: 60 };
  const result = simulatePrepayment(loan, 5000);
  assert.ok(result.interestSaved > 0);
  assert.ok(result.monthsSaved > 0);
  assert.ok(result.withPrepayment.months < result.baseline.months);
  assert.equal(result.withPrepayment.schedule.at(-1).balance, 0);
});

test('zero extra payment saves nothing', () => {
  const result = simulatePrepayment(baseLoan, 0);
  assert.equal(result.interestSaved, 0);
  assert.equal(result.monthsSaved, 0);
});
