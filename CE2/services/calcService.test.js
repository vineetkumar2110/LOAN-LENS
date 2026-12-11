import test from 'node:test';
import assert from 'node:assert/strict';
import { runEmi, runCompare, runPrepayment, scenarioTypes } from './calcService.js';

const loan = { principal: '500000', annualRate: '12', months: '36', processingFeeType: 'percent', processingFee: '2', otherCharges: '' };

test('form strings are converted to numbers', () => {
  const { inputs, result } = runEmi({ loan });
  assert.equal(inputs.loan.principal, 500000);
  assert.equal(inputs.loan.otherCharges, 0);
  assert.ok(result.emi > 0);
});

test('bad input is rejected with a readable list of problems', () => {
  assert.throws(
    () => runEmi({ loan: { ...loan, principal: 'abc', months: 0 } }),
    (err) => err.status === 400 && 'loan.principal' in err.details && 'loan.months' in err.details,
  );
});

test('missing loan object is rejected', () => {
  assert.throws(() => runEmi({}), (err) => err.status === 400);
});

test('upfront charges that swallow the loan are rejected', () => {
  assert.throws(() => runEmi({ loan: { ...loan, processingFeeType: 'flat', processingFee: '600000' } }), (err) => err.status === 400);
});

test('unknown fields from the client are dropped', () => {
  const { inputs } = runEmi({ loan: { ...loan, $where: 'evil', extra: 1 } });
  assert.deepEqual(Object.keys(inputs.loan).sort(), ['annualRate', 'months', 'otherCharges', 'principal', 'processingFee', 'processingFeeType']);
});

test('compare and prepayment accept valid input', () => {
  assert.ok(['A', 'B', 'tie'].includes(runCompare({ loanA: loan, loanB: { ...loan, annualRate: '10' } }).result.winner));
  assert.ok(runPrepayment({ loan, extraMonthly: '5000' }).result.interestSaved > 0);
});

test('compare errors are labelled by offer', () => {
  assert.throws(
    () => runCompare({ loanA: loan, loanB: { ...loan, annualRate: '' } }),
    (err) => err.details['loanB.annualRate'].startsWith('Offer B:'),
  );
});

test('scenario summaries are built from results', () => {
  const { result } = runEmi({ loan });
  assert.deepEqual(Object.keys(scenarioTypes.emi.summarize(result)), ['emi', 'totalBorrowingCost', 'effectiveRate']);
});
