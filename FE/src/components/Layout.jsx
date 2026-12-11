import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const links = [
  { to: '/calculator', label: 'EMI calculator' },
  { to: '/compare', label: 'Compare loans' },
  { to: '/prepayment', label: 'Prepayment' },
]

const navLinkClass = ({ isActive }) =>
  `rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
    isActive ? 'bg-navy-800 text-white' : 'text-navy-100 hover:bg-navy-800 hover:text-white'
  }`

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/')
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-navy-900">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Link to="/" className="font-display text-2xl font-semibold text-white">
            LoanLens
          </Link>
          <nav className="flex flex-wrap items-center gap-1" aria-label="Main">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className={navLinkClass}>
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            {user ? (
              <>
                <NavLink to="/dashboard" className={navLinkClass}>
                  My scenarios
                </NavLink>
                <button
                  onClick={handleLogout}
                  className="rounded-md border border-navy-600 px-3 py-1.5 text-sm font-medium text-navy-100 hover:bg-navy-800"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={navLinkClass}>
                  Log in
                </NavLink>
                <Link to="/register" className="rounded-md bg-brand-500 px-3 py-1.5 text-sm font-semibold text-white hover:bg-brand-400">
                  Create account
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-navy-100 bg-navy-50">
        <p className="mx-auto max-w-6xl px-4 py-5 text-sm text-navy-600">
          LoanLens is an educational tool, not financial advice. Results assume a fixed interest rate, monthly reducing-balance
          repayments, and upfront charges deducted from the amount you receive. Check the final terms with your lender.
        </p>
      </footer>
    </div>
  )
}
