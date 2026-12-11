import { NumberInput } from './ui.jsx'
import { formatMonths } from '../utils/format.js'

// The same set of loan inputs is used on all three calculator pages.
// `value` is the form state object, `onChange` receives a new copy of it.
export default function LoanFields({ value, onChange, idPrefix }) {
  const set = (field) => (e) => onChange({ ...value, [field]: e.target.value })
  const months = Number(value.months)
  const isPercentFee = value.processingFeeType !== 'flat'

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <NumberInput id={`${idPrefix}-principal`} label="Loan amount" prefix="₹" value={value.principal} onChange={set('principal')} />
      <NumberInput id={`${idPrefix}-rate`} label="Interest rate (per year)" suffix="%" value={value.annualRate} onChange={set('annualRate')} />
      <NumberInput
        id={`${idPrefix}-months`}
        label="Tenure"
        suffix="months"
        step="1"
        value={value.months}
        onChange={set('months')}
        hint={Number.isInteger(months) && months > 0 ? formatMonths(months) : undefined}
      />

      <div>
        <label htmlFor={`${idPrefix}-fee`} className="mb-1 block text-sm font-medium">
          Processing fee
        </label>
        <div className="flex gap-2">
          <input
            id={`${idPrefix}-fee`}
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={value.processingFee}
            onChange={set('processingFee')}
            className="tabular w-full min-w-0 rounded-md border border-navy-200 bg-white px-3 py-2 focus:border-brand-500"
          />
          <select
            aria-label="Processing fee type"
            value={value.processingFeeType}
            onChange={set('processingFeeType')}
            className="rounded-md border border-navy-200 bg-white px-2 py-2 text-sm focus:border-brand-500"
          >
            <option value="percent">% of loan</option>
            <option value="flat">₹ flat</option>
          </select>
        </div>
        <p className="mt-1 text-xs text-navy-500">{isPercentFee ? 'Most lenders charge 1% to 3%.' : 'A fixed rupee amount.'}</p>
      </div>

      <div className="sm:col-span-2">
        <NumberInput
          id={`${idPrefix}-other`}
          label="Other upfront charges"
          prefix="₹"
          value={value.otherCharges}
          onChange={set('otherCharges')}
          hint="Documentation, insurance, stamp duty or anything else charged at the start."
        />
      </div>
    </div>
  )
}
