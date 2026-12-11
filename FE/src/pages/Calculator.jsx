import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import LoanFields from '../components/LoanFields.jsx'
import SaveScenario from '../components/SaveScenario.jsx'
import { BalanceChart, CostBreakdownChart, PaymentSplitChart, COLORS } from '../components/charts.jsx'
import { Button, ErrorBanner, PageHeader, Panel, Stat } from '../components/ui.jsx'
import { useAsyncAction } from '../hooks/useAsyncAction.js'
import { calculateEmi } from '../services/loanService.js'
import { formatINR, formatINR2, formatMonths, formatPercent } from '../utils/format.js'
import { defaultLoan, loanToForm, validateLoanForm } from '../utils/loan.js'

const PREVIEW_ROWS = 12

export default function Calculator() {
  // When opened from "My scenarios", the saved inputs arrive through the router's location state.
  const location = useLocation()
  const savedLoan = location.state?.inputs?.loan

  const [loan, setLoan] = useState(savedLoan ? loanToForm(savedLoan) : defaultLoan)
  const { data, loading, error, setError, run } = useAsyncAction(null)
  const [showAllRows, setShowAllRows] = useState(false)

  async function calculate(currentLoan) {
    const clientError = validateLoanForm(currentLoan)
    if (clientError) {
      setError(clientError)
      return
    }
    const res = await run(() => calculateEmi(currentLoan))
    if (res) setShowAllRows(false)
  }

  // Run once when the page opens so it isn't empty.
  useEffect(() => {
    calculate(loan)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleSubmit(e) {
    e.preventDefault()
    calculate(loan)
  }

  const result = data?.result
  const rows = result ? (showAllRows ? result.schedule : result.schedule.slice(0, PREVIEW_ROWS)) : []

  return (
    <>
      <PageHeader title="EMI calculator">
        Enter an offer to see what it really costs, including the fees that don't appear in the advertised rate.
      </PageHeader>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-[22rem_1fr]">
        <form onSubmit={handleSubmit} className="space-y-5 self-start">
          <Panel title="Loan offer">
            <LoanFields idPrefix="calc" value={loan} onChange={setLoan} />
          </Panel>
          <Button type="submit" loading={loading} className="w-full">
            Calculate
          </Button>
          <ErrorBanner>{error}</ErrorBanner>
        </form>

        {result && (
          <div className="space-y-8">
            <dl className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              <Stat label="Monthly EMI" value={formatINR(result.emi)} tone="brand" />
              <Stat label="Total interest" value={formatINR(result.totalInterest)} />
              <Stat label="Upfront charges" value={formatINR(result.upfrontCharges)} tone="cost" note="Processing fee and other charges" />
              <Stat label="Total borrowing cost" value={formatINR(result.totalBorrowingCost)} tone="cost" note="Interest plus upfront charges" />
              <Stat label="You receive" value={formatINR(result.netDisbursed)} note={`You repay ${formatINR(result.totalPayable)} in total`} />
              <Stat
                label="Effective rate"
                value={formatPercent(result.effectiveRate)}
                tone={result.effectiveRate > data.inputs.loan.annualRate + 0.005 ? 'cost' : 'default'}
                note={`Advertised: ${formatPercent(data.inputs.loan.annualRate)}`}
              />
            </dl>

            <div className="grid gap-6 md:grid-cols-2">
              <Panel title="Where your money goes">
                <CostBreakdownChart principal={data.inputs.loan.principal} interest={result.totalInterest} fees={result.upfrontCharges} />
              </Panel>
              <Panel title="Remaining balance">
                <BalanceChart
                  data={[{ month: 0, balance: data.inputs.loan.principal }, ...result.schedule]}
                  lines={[{ key: 'balance', name: 'Balance', color: COLORS.principal }]}
                />
              </Panel>
            </div>

            <Panel title="Each payment, split into principal and interest">
              <PaymentSplitChart schedule={result.schedule} />
            </Panel>

            <Panel title={`Repayment schedule (${formatMonths(result.months)})`}>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[32rem] text-right text-sm">
                  <thead>
                    <tr className="border-b border-navy-100 text-navy-600">
                      <th className="py-2 pr-3 text-left font-medium">Month</th>
                      <th className="px-3 py-2 font-medium">Payment</th>
                      <th className="px-3 py-2 font-medium">Principal</th>
                      <th className="px-3 py-2 font-medium">Interest</th>
                      <th className="py-2 pl-3 font-medium">Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.month} className="border-b border-navy-50">
                        <td className="py-2 pr-3 text-left">{row.month}</td>
                        <td className="px-3 py-2">{formatINR2(row.payment)}</td>
                        <td className="px-3 py-2">{formatINR2(row.principal)}</td>
                        <td className="px-3 py-2">{formatINR2(row.interest)}</td>
                        <td className="py-2 pl-3">{formatINR2(row.balance)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {result.schedule.length > PREVIEW_ROWS && (
                <button onClick={() => setShowAllRows((v) => !v)} className="mt-3 text-sm font-semibold text-brand-600 hover:underline">
                  {showAllRows ? 'Show first 12 months only' : `Show all ${result.schedule.length} months`}
                </button>
              )}
            </Panel>

            <Panel title="Keep this calculation">
              <SaveScenario type="emi" inputs={data.inputs} />
            </Panel>
          </div>
        )}
      </div>
    </>
  )
}
