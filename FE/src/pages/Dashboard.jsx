import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import { getErrorMessage } from '../services/api.js'
import { deleteScenario, listScenarios, renameScenario } from '../services/loanService.js'
import { Button, ErrorBanner, PageHeader, Spinner } from '../components/ui.jsx'
import { formatINR } from '../utils/format.js'

// How each kind of saved scenario is labelled, where "Open" goes, and its one-line summary.
const TYPES = {
  emi: {
    label: 'EMI calculation',
    path: '/calculator',
    summary: (s) => `EMI ${formatINR(s.emi)}, total borrowing cost ${formatINR(s.totalBorrowingCost)}`,
  },
  compare: {
    label: 'Loan comparison',
    path: '/compare',
    summary: (s) => (s.winner === 'tie' ? 'Both offers cost about the same' : `Offer ${s.winner} is cheaper by ${formatINR(s.costDifference)}`),
  },
  prepayment: {
    label: 'Prepayment plan',
    path: '/prepayment',
    summary: (s) => `Saves ${formatINR(s.interestSaved)} in interest and ${s.monthsSaved} months`,
  },
}

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [items, setItems] = useState(null) // null = still loading
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    listScenarios()
      .then((scenarios) => active && setItems(scenarios))
      .catch((err) => {
        if (active) {
          setError(getErrorMessage(err))
          setItems([])
        }
      })
    return () => {
      active = false
    }
  }, [])

  async function handleRename(item) {
    const nextName = window.prompt('Enter a new name for this scenario:', item.name)
    if (!nextName || nextName.trim() === item.name) return
    try {
      const updated = await renameScenario(item.id, nextName.trim())
      setItems((current) => current.map((s) => (s.id === item.id ? updated : s)))
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this saved scenario?')) return
    try {
      await deleteScenario(id)
      setItems((current) => current.filter((item) => item.id !== id))
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  function handleOpen(item) {
    // Pass the saved inputs to the calculator page through router state; it fills its form with them.
    navigate(TYPES[item.type].path, { state: { inputs: item.inputs } })
  }

  const counts = items
    ? {
        total: items.length,
        emi: items.filter((i) => i.type === 'emi').length,
        compare: items.filter((i) => i.type === 'compare').length,
        prepayment: items.filter((i) => i.type === 'prepayment').length,
      }
    : null

  return (
    <>
      <PageHeader title={`Welcome, ${user.name.split(' ')[0]}`}>Your saved calculations, comparisons and prepayment plans.</PageHeader>

      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
        <ErrorBanner>{error}</ErrorBanner>

        {counts && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-navy-100 bg-white p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-navy-500">Total Saved</p>
              <p className="tabular mt-1 font-display text-2xl font-semibold text-navy-900">{counts.total}</p>
            </div>
            <div className="rounded-lg border border-navy-100 bg-white p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-navy-500">EMI Calculations</p>
              <p className="tabular mt-1 font-display text-2xl font-semibold text-brand-600">{counts.emi}</p>
            </div>
            <div className="rounded-lg border border-navy-100 bg-white p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-navy-500">Loan Comparisons</p>
              <p className="tabular mt-1 font-display text-2xl font-semibold text-navy-900">{counts.compare}</p>
            </div>
            <div className="rounded-lg border border-navy-100 bg-white p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-navy-500">Prepayment Plans</p>
              <p className="tabular mt-1 font-display text-2xl font-semibold text-emerald-700">{counts.prepayment}</p>
            </div>
          </div>
        )}

        {items === null && <Spinner />}

        {items && items.length === 0 && !error && (
          <div className="rounded-lg border border-dashed border-navy-200 p-10 text-center">
            <p className="text-lg font-semibold">Nothing saved yet</p>
            <p className="mt-1 text-navy-600">Run a calculation and choose "Save scenario" to keep it here.</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Link to="/calculator" className="font-semibold text-brand-600 hover:underline">
                Open the EMI calculator
              </Link>
              <Link to="/compare" className="font-semibold text-brand-600 hover:underline">
                Compare two offers
              </Link>
            </div>
          </div>
        )}

        {items && items.length > 0 && (
          <ul className="divide-y divide-navy-100 rounded-lg border border-navy-100">
            {items.map((item) => {
              const type = TYPES[item.type]
              return (
                <li key={item.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 p-4">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{item.name}</p>
                    <p className="text-sm text-navy-600">
                      {type.label}, saved {new Date(item.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                    <p className="mt-1 text-sm">{type.summary(item.summary)}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="secondary" onClick={() => handleOpen(item)}>
                      Open
                    </Button>
                    <Button variant="secondary" onClick={() => handleRename(item)}>
                      Rename
                    </Button>
                    <Button variant="danger" onClick={() => handleDelete(item.id)}>
                      Delete
                    </Button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </>
  )
}
