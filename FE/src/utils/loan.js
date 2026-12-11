// Form state keeps every field as a string (that's what <input> gives us, and it lets
// people clear a box while typing). Both the client and server validate the numbers.
export const defaultLoan = {
  principal: '500000',
  annualRate: '12',
  months: '36',
  processingFeeType: 'percent',
  processingFee: '2',
  otherCharges: '0',
}

// Saved scenarios come back from the server as numbers; turn them into form strings again.
export const loanToForm = (loan) => Object.fromEntries(Object.entries(loan).map(([key, value]) => [key, String(value)]))

const MAX_MONEY = 100_000_000

/** Returns the first validation error message, or '' if valid. */
export function validateLoanForm(raw, prefix = '') {
  const principal = Number(raw.principal)
  const annualRate = Number(raw.annualRate)
  const months = Number(raw.months)
  const feeType = raw.processingFeeType === 'flat' ? 'flat' : 'percent'
  const fee = raw.processingFee === '' ? 0 : Number(raw.processingFee)
  const other = raw.otherCharges === '' ? 0 : Number(raw.otherCharges)

  if (!Number.isFinite(principal) || principal < 1000 || principal > MAX_MONEY) {
    return `${prefix}Loan amount must be between ₹1,000 and ₹10,00,00,000.`
  }
  if (!Number.isFinite(annualRate) || annualRate < 0 || annualRate > 60) {
    return `${prefix}Interest rate must be between 0% and 60%.`
  }
  if (!Number.isInteger(months) || months < 1 || months > 120) {
    return `${prefix}Tenure must be a whole number between 1 and 120 months.`
  }
  const maxFee = feeType === 'percent' ? 10 : MAX_MONEY
  if (!Number.isFinite(fee) || fee < 0 || fee > maxFee) {
    return `${prefix}Processing fee must be between 0 and ${feeType === 'percent' ? '10%' : '₹10 Cr'}.`
  }
  if (!Number.isFinite(other) || other < 0 || other > MAX_MONEY) {
    return `${prefix}Other upfront charges cannot be negative.`
  }
  const upfront = (feeType === 'flat' ? fee : (principal * fee) / 100) + other
  if (upfront >= principal) {
    return `${prefix}Upfront charges must be less than the loan amount.`
  }
  return ''
}
