import { Routes, Route, Link } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import Landing from './pages/Landing.jsx'
import Calculator from './pages/Calculator.jsx'
import Compare from './pages/Compare.jsx'
import Prepayment from './pages/Prepayment.jsx'
import Dashboard from './pages/Dashboard.jsx'
import AuthPage from './pages/AuthPage.jsx'

function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="font-display text-4xl">Page not found</h1>
      <p className="mt-3 text-navy-600">That address doesn't exist in LoanLens.</p>
      <Link to="/" className="mt-6 inline-block font-semibold text-brand-600 hover:underline">
        Back to the home page
      </Link>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/calculator" element={<Calculator />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/prepayment" element={<Prepayment />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
