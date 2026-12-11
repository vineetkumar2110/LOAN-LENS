import { useCallback, useState } from 'react'
import { getErrorMessage } from '../services/api.js'

/** Manages data, loading, and error state for async API actions across pages. */
export function useAsyncAction(initialData = null) {
  const [data, setData] = useState(initialData)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const run = useCallback(async (fn) => {
    setLoading(true)
    setError('')
    try {
      const result = await fn()
      setData(result)
      return result
    } catch (err) {
      setError(getErrorMessage(err))
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  return { data, setData, loading, error, setError, run }
}
