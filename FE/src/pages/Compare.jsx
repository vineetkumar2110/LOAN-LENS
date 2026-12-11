import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import LoanFields from '../components/LoanFields.jsx'
import SaveScenario from '../components/SaveScenario.jsx'
import { BalanceChart, CompareCostChart, COLORS } from '../components/charts.jsx'
import { Button, ErrorBanner, PageHeader, Panel } from '../components/ui.jsx'
import { useAsyncAction } from '../hooks/useAsyncAction.js'
import { compareLoans } from '../services/loanService.js'
import { formatINR, formatMonths, formatPercent } from '../utils/format.js'
import { defaultLoan, loanToForm, validateLoanForm } from '../utils/loan.js'

// Two sensible starting offers that show the "lower rate, higher fee" effect straight away.
const startA = { ...defaultLoan, annualRate: '12', processingFee: '1' }
const startB = { ...defaultLoan, annualRate: '11', processingFee: '3.5' }

// Each row of the comparison table. `lowerIsBetter` marks the cell to highlight.
const rowsConfig = [
  { label: 'Interest rate (advertised)', get: (r, i) => formatPercent(i.annualRate) },
  { label: 'Tenure', get: (r, i) => formatMonths(i.months) },
  { label: 'Monthly EMI', get: (r) => formatINR(r.emi), value: (r) => r.emi, lowerIsBetter: true },
  { label: 'Total interest', get: (r) => formatINR(r.totalInterest), value: (r) => r.totalInterest, lowerIsBetter: true },
  { label: 'Upfront charges', get: (r) => formatINR(r.upfrontCharges), value: (r) => r.upfrontCharges, lowerIsBetter: true },
  { label: 'Total borrowing cost', get: (r) => formatINR(r.totalBorrowingCost), value: (r) => r.totalBorrowingCost, lowerIsBetter: true, strong: true },
  { label: 'Effective rate', get: (r) => formatPercent(r.effectiveRate), value: (r) => r.effectiveRate, lowerIsBetter: true },
]

export default function Compare() {
  const location = useLocation()
  const saved = location.state?.inputs

  const [loanA, setLoanA] = useState(saved?.loanA ? loanToForm(saved.loanA) : startA)
  const [loanB, setLoanB] = useState(saved?.loanB ? loanToForm(saved.loanB) : startB)
  const { data, loading, error, setError, run } = useAsyncAction(null)

  async function compare(a, b) {
    const errA = validateLoanForm(a, 'Offer A: ')
    if (errA) {
      setError(errA)
      return
    }
    const errB = validateLoanForm(b, 'Offer B: ')
    if (errB) {
      setError(errB)
      return
    }
    await run(() => compareLoans(a, b))
  }

  useEffect(() => {
    compare(loanA, loanB)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleSubmit(e) {
    e.preventDefault()
    compare(loanA, loanB)
  }

  const result = data?.result

  // Merge both schedules into one table of rows keyed by month, so one chart can draw both lines.
  let balanceData = []
  if (result) {
    const longest = Math.max(result.a.schedule.length, result.b.schedule.length)
    balanceData = [{ month: 0, a: data.inputs.loanA.principal, b: data.inputs.loanB.principal }]
    for (let m = 1; m <= longest; m += 1) {
      balanceData.push({ month: m, a: result.a.schedule[m - 1]?.balance ?? 0, b: result.b.schedule[m - 1]?.balance ?? 0 })
    }
  }

  return (
    <>
      <PageHeader title="Compare two loan offers">
        The offer with the lower advertised rate is not always the cheaper one. Enter both and see the total cost.
      </PageHeader>

      <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-6 lg:grid-cols-2">
            <Panel title="Offer A">
              <LoanFields idPrefix="a" value={loanA} onChange={setLoanA} />
            </Panel>
            <Panel title="Offer B">
              <LoanFields idPrefix="b" value={loanB} onChange={setLoanB} />
            </Panel>
          </div>
          <Button type="submit" loading={loading}>
            Compare offers
          </Button>
          <ErrorBanner>{error}</ErrorBanner>
        </form>

        {result && (
          <>
            <section className="rounded-lg bg-navy-900 p-6 text-white">
              <h2 className="font-display text-3xl font-semibold">
                {result.winner === 'tie' ? 'Both offers cost about the same' : `Offer ${result.winner} is the cheaper loan`}
              </h2>
              <ul className="mt-4 space-y-2 text-navy-100">
                {result.insights.map((item, index) => (
                  <li key={index}>{item.message}</li>
                ))}
              </ul>
            </section>

            <Panel title="Side by side">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[28rem] text-sm">
                  <thead>
                    <tr className="border-b border-navy-100 text-left text-navy-600">
                      <th className="py-2 pr-3 font-medium"> </th>
                      <th className="px-3 py-2 text-right font-medium">Offer A</th>
                      <th className="py-2 pl-3 text-right font-medium">Offer B</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rowsConfig.map((row) => {
                      const valueA = row.value?.(result.a)
                      const valueB = row.value?.(result.b)
                      const aBetter = row.lowerIsBetter && valueA < valueB
                      const bBetter = row.lowerIsBetter && valueB < valueA
                      const best = 'font-semibold text-emerald-700'
                      return (
                        <tr key={row.label} className={`border-b border-navy-50 ${row.strong ? 'bg-navy-50' : ''}`}>
                          <th scope="row" className="py-2.5 pr-3 text-left font-medium">
                            {row.label}
                          </th>
                          <td className={`px-3 py-2.5 text-right ${aBetter ? best : ''}`}>{row.get(result.a, data.inputs.loanA)}</td>
                          <td className={`py-2.5 pl-3 text-right ${bBetter ? best : ''}`}>{row.get(result.b, data.inputs.loanB)}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-xs text-navy-500">Green marks the lower (better) figure in each row.</p>
            </Panel>

            <div className="grid gap-6 md:grid-cols-2">
              <Panel title="What each offer costs">
                <CompareCostChart
                  data={[
                    { name: 'Offer A', interest: result.a.totalInterest, fees: result.a.upfrontCharges },
                    { name: 'Offer B', interest: result.b.totalInterest, fees: result.b.upfrontCharges },
                  ]}
                />
              </Panel>
              <Panel title="Remaining balance over time">
                <BalanceChart
                  data={balanceData}
                  lines={[
                    { key: 'a', name: 'Offer A', color: COLORS.offerA },
                    { key: 'b', name: 'Offer B', color: COLORS.offerB, dashed: true },
                  ]}
                />
              </Panel>
            </div>

            <Panel title="Keep this comparison">
              <SaveScenario type="compare" inputs={data.inputs} />
            </Panel>
          </>
        )}
      </div>
    </>
  )
}
