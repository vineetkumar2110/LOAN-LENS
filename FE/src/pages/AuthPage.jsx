import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { getErrorMessage } from '../services/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { Button, ErrorBanner, TextInput } from '../components/ui.jsx'

// One component, two modes: "login" and "register".
export default function AuthPage({ mode }) {
  const isRegister = mode === 'register'
  const { login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      if (isRegister) await register(name, email, password)
      else await login(email, password)
      // Send people back to where they were headed (set by ProtectedRoute), or to their dashboard.
      navigate(location.state?.from || '/dashboard', { replace: true })
    } catch (err) {
      setError(getErrorMessage(err))
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-display text-4xl font-semibold">{isRegister ? 'Create your account' : 'Log in'}</h1>
      <p className="mt-2 text-navy-600">
        {isRegister ? 'An account lets you save comparisons and come back to them.' : 'Welcome back. Your saved scenarios are waiting.'}
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        {isRegister && <TextInput id="name" label="Name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />}
        <TextInput id="email" label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        <div>
          <TextInput
            id="password"
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
          />
          {isRegister && <p className="mt-1 text-xs text-navy-500">At least 8 characters.</p>}
        </div>
        <ErrorBanner>{error}</ErrorBanner>
        <Button type="submit" loading={loading} className="w-full">
          {isRegister ? 'Create account' : 'Log in'}
        </Button>
      </form>

      <p className="mt-6 text-sm text-navy-600">
        {isRegister ? 'Already have an account?' : 'New to LoanLens?'}{' '}
        <Link to={isRegister ? '/login' : '/register'} state={location.state} className="font-semibold text-brand-600 hover:underline">
          {isRegister ? 'Log in' : 'Create an account'}
        </Link>
      </p>
    </div>
  )
}
