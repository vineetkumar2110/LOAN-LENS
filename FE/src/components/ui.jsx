// Small reusable building blocks. Keeping them here means every page looks consistent.

export function PageHeader({ title, children }) {
  return (
    <div className="border-b border-navy-100 bg-navy-50">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="font-display text-3xl font-semibold sm:text-4xl">{title}</h1>
        {children && <p className="mt-2 max-w-2xl text-navy-600">{children}</p>}
      </div>
    </div>
  )
}

// A bordered section. Borders (not shadows) keep the interface calm and print-like.
export function Panel({ title, children, className = '' }) {
  return (
    <section className={`rounded-lg border border-navy-100 bg-white p-5 ${className}`}>
      {title && <h2 className="mb-4 text-lg font-semibold">{title}</h2>}
      {children}
    </section>
  )
}

// One headline number. `tone` changes the number's colour to carry meaning.
const toneClass = {
  default: 'text-navy-900',
  cost: 'text-amber-700',
  saving: 'text-emerald-700',
  brand: 'text-brand-600',
}
export function Stat({ label, value, note, tone = 'default' }) {
  return (
    <div className="border-l-2 border-navy-100 pl-4">
      <dt className="text-sm text-navy-600">{label}</dt>
      <dd className={`tabular font-display text-3xl font-semibold ${toneClass[tone]}`}>{value}</dd>
      {note && <p className="mt-0.5 text-xs text-navy-500">{note}</p>}
    </div>
  )
}

const inputBase =
  'w-full rounded-md border border-navy-200 bg-white py-2 text-navy-900 placeholder:text-navy-300 focus:border-brand-500'

export function NumberInput({ id, label, hint, prefix, suffix, value, onChange, step = 'any', min = 0 }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      <div className="relative">
        {prefix && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-navy-400">{prefix}</span>}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          step={step}
          value={value}
          onChange={onChange}
          className={`${inputBase} tabular ${prefix ? 'pl-8' : 'pl-3'} ${suffix ? 'pr-12' : 'pr-3'}`}
        />
        {suffix && <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-navy-400">{suffix}</span>}
      </div>
      {hint && <p className="mt-1 text-xs text-navy-500">{hint}</p>}
    </div>
  )
}

export function TextInput({ id, label, type = 'text', value, onChange, autoComplete }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      <input id={id} type={type} value={value} onChange={onChange} autoComplete={autoComplete} className={`${inputBase} px-3`} />
    </div>
  )
}

const buttonStyles = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700 disabled:bg-navy-300',
  secondary: 'border border-navy-200 bg-white text-navy-900 hover:bg-navy-50 disabled:text-navy-300',
  danger: 'border border-red-200 bg-white text-red-700 hover:bg-red-50',
}
export function Button({ variant = 'primary', loading = false, children, className = '', ...rest }) {
  return (
    <button
      {...rest}
      disabled={loading || rest.disabled}
      className={`rounded-md px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed ${buttonStyles[variant]} ${className}`}
    >
      {loading ? 'Working...' : children}
    </button>
  )
}

export function ErrorBanner({ children }) {
  if (!children) return null
  return (
    <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
      {children}
    </div>
  )
}

export function Spinner() {
  return (
    <div className="flex justify-center py-24" role="status" aria-label="Loading">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-navy-100 border-t-brand-500" />
    </div>
  )
}
