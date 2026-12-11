import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import LoanFields from '../components/LoanFields.jsx'
import SaveScenario from '../components/SaveScenario.jsx'
import { BalanceChart, SavingsChart, COLORS } from '../components/charts.jsx'
import { Button, ErrorBanner, NumberInput, PageHeader, Panel, Stat } from '../components/ui.jsx'
import { useAsyncAction } from '../hooks/useAsyncAction.js'
import { simulatePrepayment } from '../services/loanService.js'
import { formatINR, formatMonths } from '../utils/format.js'
import { defaultLoan, loanToForm, validateLoanForm } from '../utils/loan.js'

export default function Prepayment() {
  const location = useLocation()
  const saved = location.state?.inputs

  const [loan, setLoan] = useState(saved?.loan ? loanToForm(saved.loan) : defaultLoan)
  const [extra, setExtra] = useState(saved ? String(saved.extraMonthly) : '5000')
  const { data, loading, error, setError, run } = useAsyncAction(null)

  async function simulate(currentLoan, currentExtra) {
    const clientError = validateLoanForm(currentLoan)
    if (clientError) {
      setError(clientError)
      return
    }
    const extraNum = currentExtra === '' ? 0 : Number(currentExtra)
    if (!Number.isFinite(extraNum) || extraNum < 0) {
      setError('Extra monthly payment must be 0 or greater.')
      return
    }
    await run(() => simulatePrepayment(currentLoan, currentExtra))
  }

  useEffect(() => {
    simulate(loan, extra)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleSubmit(e) {
    e.preventDefault()
    simulate(loan, extra)
  }

  const result = data?.result
  let balanceData = []
  if (result) {
    const longest = result.baseline.schedule.length
    balanceData = [{ month: 0, plan: data.inputs.loan.principal, extra: data.inputs.loan.principal }]
    for (let m = 1; m <= longest; m += 1) {
      balanceData.push({
        month: m,
        plan: result.baseline.schedule[m - 1]?.balance ?? 0,
        extra: result.withPrepayment.schedule[m - 1]?.balance ?? 0,
      })
    }
  }

  return (
    <>
      <PageHeader title="Prepayment simulator">
        Paying a little extra each month goes straight to the principal. See how much interest that saves and how much sooner you finish.
      </PageHeader>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-[22rem_1fr]">
        <form onSubmit={handleSubmit} className="space-y-5 self-start">
          <Panel title="Loan offer">
            <LoanFields idPrefix="pre" value={loan} onChange={setLoan} />
          </Panel>
          <Panel title="Extra payment">
            <NumberInput
              id="pre-extra"
              label="Extra each month"
              prefix="₹"
              value={extra}
              onChange={(e) => setExtra(e.target.value)}
              hint="Added to your EMI every month, on top of the scheduled payment."
            />
          </Panel>
          <Button type="submit" loading={loading} className="w-full">
            Simulate
          </Button>
          <ErrorBanner>{error}</ErrorBanner>
        </form>

        {result && (
          <div className="space-y-8">
            <dl className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              <Stat label="Interest saved" value={formatINR(result.interestSaved)} tone="saving" />
              <Stat label="Finish sooner by" value={formatMonths(result.monthsSaved)} tone="saving" note={`New tenure: ${formatMonths(result.withPrepayment.months)}`} />
              <Stat label="Total interest" value={formatINR(result.withPrepayment.totalInterest)} note={`Without extra payments: ${formatINR(result.baseline.totalInterest)}`} />
            </dl>

            {Number(data.inputs.extraMonthly) === 0 && (
              <p className="rounded-md bg-navy-50 px-4 py-3 text-sm text-navy-600">
                Enter an extra monthly amount above to see the savings. The table below shows common amounts.
              </p>
            )}

            <Panel title="Remaining balance with and without extra payments">
              <BalanceChart
                data={balanceData}
                lines={[
                  { key: 'plan', name: 'Scheduled EMI only', color: COLORS.offerB, dashed: true },
                  { key: 'extra', name: `With ${formatINR(data.inputs.extraMonthly)} extra`, color: COLORS.saving },
                ]}
              />
            </Panel>

            <Panel title="Interest saved at different extra amounts">
              <SavingsChart
                data={result.strategies.map((s) => ({ label: formatINR(s.extraMonthly), saved: s.interestSaved }))}
              />
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[28rem] text-right text-sm">
                  <thead>
                    <tr className="border-b border-navy-100 text-navy-600">
                      <th className="py-2 pr-3 text-left font-medium">Extra per month</th>
                      <th className="px-3 py-2 font-medium">Tenure</th>
                      <th className="px-3 py-2 font-medium">Total interest</th>
                      <th className="py-2 pl-3 font-medium">Interest saved</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.strategies.map((s) => (
                      <tr key={s.extraMonthly} className="border-b border-navy-50">
                        <td className="py-2 pr-3 text-left">{formatINR(s.extraMonthly)}</td>
                        <td className="px-3 py-2">{formatMonths(s.months)}</td>
                        <td className="px-3 py-2">{formatINR(s.totalInterest)}</td>
                        <td className="py-2 pl-3 font-semibold text-emerald-700">{formatINR(s.interestSaved)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-xs text-navy-500">
                Check your loan agreement first: some lenders charge a prepayment fee, which these figures do not include.
              </p>
            </Panel>

            <Panel title="Keep this plan">
              <SaveScenario type="prepayment" inputs={data.inputs} />
            </Panel>
          </div>
        )}
      </div>
    </>
  )
}
