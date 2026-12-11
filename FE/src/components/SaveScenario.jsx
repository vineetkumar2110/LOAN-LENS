import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getErrorMessage } from '../services/api.js'
import { createScenario } from '../services/loanService.js'
import { useAuth } from '../context/AuthContext.jsx'
import { Button, ErrorBanner } from './ui.jsx'

// Saves exactly what was calculated. `inputs` is the cleaned input object the server sent back.
export default function SaveScenario({ type, inputs }) {
  const { user } = useAuth()
  const [name, setName] = useState('')
  const [status, setStatus] = useState('idle') // idle | saving | saved | error
  const [error, setError] = useState('')

  if (!user) {
    return (
      <p className="text-sm text-navy-600">
        <Link to="/login" className="font-semibold text-brand-600 hover:underline">
          Log in
        </Link>{' '}
        or{' '}
        <Link to="/register" className="font-semibold text-brand-600 hover:underline">
          create a free account
        </Link>{' '}
        to save this and come back to it later.
      </p>
    )
  }

  async function handleSave(e) {
    e.preventDefault()
    setStatus('saving')
    setError('')
    try {
      await createScenario({ name, type, inputs })
      setStatus('saved')
    } catch (err) {
      setError(getErrorMessage(err))
      setStatus('error')
    }
  }

  if (status === 'saved') {
    return (
      <p className="text-sm text-emerald-700">
        Saved. Find it under{' '}
        <Link to="/dashboard" className="font-semibold underline">
          My scenarios
        </Link>
        .
      </p>
    )
  }

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-2">
      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-48 flex-1">
          <label htmlFor="scenario-name" className="mb-1 block text-sm font-medium">
            Name this scenario
          </label>
          <input
            id="scenario-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={80}
            placeholder="e.g. Bank A vs Bank B for the laptop loan"
            className="w-full rounded-md border border-navy-200 px-3 py-2 text-sm placeholder:text-navy-300 focus:border-brand-500"
          />
        </div>
        <Button type="submit" loading={status === 'saving'} disabled={!name.trim()}>
          Save scenario
        </Button>
      </div>
      <ErrorBanner>{error}</ErrorBanner>
    </form>
  )
}
