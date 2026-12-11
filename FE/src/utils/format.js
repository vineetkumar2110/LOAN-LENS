// Display helpers. Intl.NumberFormat with "en-IN" gives Indian digit grouping (12,34,567).
const rupees0 = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const rupees2 = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 })
const compact = new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 })

export const formatINR = (n) => rupees0.format(Number(n) || 0)
export const formatINR2 = (n) => rupees2.format(Number(n) || 0)
export const formatCompactINR = (n) => `₹${compact.format(Number(n) || 0)}`
export const formatPercent = (n) => `${Number(n || 0).toFixed(2)}%`

export function formatMonths(total) {
  const years = Math.floor(total / 12)
  const months = total % 12
  const parts = []
  if (years) parts.push(`${years} yr`)
  if (months || !years) parts.push(`${months} mo`)
  return parts.join(' ')
}
