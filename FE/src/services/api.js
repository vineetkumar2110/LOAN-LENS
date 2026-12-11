import axios from 'axios'

// One configured axios instance used by the whole app.
// withCredentials lets the browser send/receive the httpOnly login cookie.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
})

// Turns any failed request into a sentence we can show the user.
export function getErrorMessage(err) {
  const data = err?.response?.data
  if (data?.details && typeof data.details === 'object') {
    const problems = Object.values(data.details)
    if (problems.length > 0) return problems.join('. ')
  }
  if (data?.message) return data.message
  if (err?.code === 'ERR_NETWORK') return 'Could not reach the server. Is the CE2 API running on port 5000?'
  return err?.message || 'Something went wrong. Please try again.'
}

export default api
