import test from 'node:test';
import assert from 'node:assert/strict';

process.env.MONGO_URI ||= 'mongodb://127.0.0.1:27017/loanlens_test';
process.env.JWT_SECRET ||= 'test-secret-for-unit-tests-only';

const { createApp } = await import('../app.js');

async function startTestServer() {
  const app = createApp();
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();
  return {
    baseUrl: `http://127.0.0.1:${port}`,
    close: () => new Promise((resolve, reject) => server.close((err) => (err ? reject(err) : resolve()))),
  };
}

test('HTTP API: health, calculation endpoints, validation, and auth guards', async (t) => {
  const srv = await startTestServer();
  t.after(() => srv.close());

  const postJson = async (path, body) => {
    const res = await fetch(`${srv.baseUrl}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return { status: res.status, data: await res.json() };
  };

  // 1. Health check
  const healthRes = await fetch(`${srv.baseUrl}/api/health`);
  assert.equal(healthRes.status, 200);
  assert.deepEqual(await healthRes.json(), { ok: true });

  // 2. EMI calculation with textbook example (1,00,000 at 12% for 12 months => EMI 8884.88)
  const emiRes = await postJson('/api/calc/emi', {
    loan: {
      principal: 100000,
      annualRate: 12,
      months: 12,
      processingFeeType: 'percent',
      processingFee: 0,
      otherCharges: 0,
    },
  });
  assert.equal(emiRes.status, 200);
  assert.equal(emiRes.data.result.emi, 8884.88);
  assert.equal(emiRes.data.result.schedule.length, 12);

  // 3. Loan comparison
  const cmpRes = await postJson('/api/calc/compare', {
    loanA: { principal: 500000, annualRate: 12, months: 36, processingFeeType: 'percent', processingFee: 1, otherCharges: 0 },
    loanB: { principal: 500000, annualRate: 11.5, months: 36, processingFeeType: 'percent', processingFee: 5, otherCharges: 0 },
  });
  assert.equal(cmpRes.status, 200);
  assert.equal(cmpRes.data.result.winner, 'A');
  assert.ok(Array.isArray(cmpRes.data.result.insights));

  // 4. Prepayment simulation
  const preRes = await postJson('/api/calc/prepayment', {
    loan: { principal: 500000, annualRate: 12, months: 60, processingFeeType: 'percent', processingFee: 1, otherCharges: 0 },
    extraMonthly: 5000,
  });
  assert.equal(preRes.status, 200);
  assert.ok(preRes.data.result.interestSaved > 0);
  assert.ok(preRes.data.result.monthsSaved > 0);

  // 5. Input validation returns 400 with field details
  const badCalc = await postJson('/api/calc/emi', { loan: { principal: 100, annualRate: -5, months: 0 } });
  assert.equal(badCalc.status, 400);
  assert.ok(badCalc.data.details['loan.principal']);

  const badLoanCreate = await postJson('/api/loans', { label: 'X', principal: 500 });
  assert.equal(badLoanCreate.status, 400);
  assert.ok(badLoanCreate.data.details.label);

  // 6. Auth-protected scenarios route rejects unauthenticated requests
  const unauthScenarios = await fetch(`${srv.baseUrl}/api/scenarios`);
  assert.equal(unauthScenarios.status, 401);

  // 7. Invalid loan ID returns 400 before hitting DB
  const badId = await fetch(`${srv.baseUrl}/api/loans/not-an-object-id`);
  assert.equal(badId.status, 400);

  // 8. Unknown route returns 404
  const notFound = await fetch(`${srv.baseUrl}/api/does-not-exist`);
  assert.equal(notFound.status, 404);
});
