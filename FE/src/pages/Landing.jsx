import { Link } from 'react-router-dom'

// The hero's memorable element: two bars showing that the advertised rate is only part of what you pay.
// It's an illustration (no real numbers), so the proportions are fixed.
function CostAnatomy() {
  return (
    <figure className="w-full max-w-md" aria-label="Illustration: an advertised rate shows only part of the total cost">
      <div>
        <p className="mb-1.5 text-sm text-navy-200">What the advertisement shows</p>
        <div className="flex h-9 overflow-hidden rounded">
          <div className="flex w-[34%] items-center bg-white/90 px-3 text-sm font-semibold text-navy-900">Rate</div>
        </div>
      </div>
      <div className="mt-6">
        <p className="mb-1.5 text-sm text-navy-200">What you actually pay beyond the loan itself</p>
        <div className="flex h-9 overflow-hidden rounded text-sm font-semibold">
          <div className="flex w-[34%] items-center bg-white/90 px-3 text-navy-900">Interest</div>
          <div className="flex w-[14%] items-center bg-amber-500 px-3 text-navy-950">Fees</div>
          <div className="flex w-[9%] items-center bg-amber-300 px-2 text-navy-950" title="Other charges" />
        </div>
        <p className="mt-2 text-xs text-navy-300">Illustration only. LoanLens calculates the real figures for your offer.</p>
      </div>
    </figure>
  )
}

const features = [
  {
    to: '/calculator',
    title: 'EMI calculator',
    text: 'See your EMI, total interest, upfront charges and the effective rate you really pay, with a month-by-month schedule.',
  },
  {
    to: '/compare',
    title: 'Compare two offers',
    text: 'Put two loan offers side by side. LoanLens shows which one costs less overall and explains why.',
  },
  {
    to: '/prepayment',
    title: 'Prepayment simulator',
    text: 'Find out how much interest you save, and how many months sooner you finish, by paying a little extra each month.',
  },
]

export default function Landing() {
  return (
    <>
      <section className="bg-navy-900 text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:grid-cols-2 md:py-24">
          <div>
            <h1 className="font-display text-5xl font-semibold leading-[1.08] sm:text-6xl">Know the true cost of borrowing.</h1>
            <p className="mt-6 max-w-lg text-lg text-navy-100">
              A low interest rate doesn't make a cheap loan. Processing fees, extra charges and the length of the loan all change what
              you pay. LoanLens adds it all up before you sign.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/calculator" className="rounded-md bg-brand-500 px-5 py-2.5 font-semibold text-white hover:bg-brand-400">
                Calculate a loan
              </Link>
              <Link to="/compare" className="rounded-md border border-navy-500 px-5 py-2.5 font-semibold text-white hover:bg-navy-800">
                Compare two offers
              </Link>
            </div>
          </div>
          <div className="flex md:justify-end">
            <CostAnatomy />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="font-display text-3xl font-semibold">Built for personal loans in India</h2>
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          {features.map((f) => (
            <div key={f.to} className="border-t-2 border-navy-900 pt-4">
              <h3 className="text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-navy-600">{f.text}</p>
              <Link to={f.to} className="mt-3 inline-block font-semibold text-brand-600 hover:underline">
                Open {f.title.toLowerCase()}
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-navy-100 bg-navy-50">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="font-display text-3xl font-semibold">What counts as the true cost</h2>
          <dl className="mt-6 grid gap-6 sm:grid-cols-2">
            <div>
              <dt className="font-semibold">Total interest</dt>
              <dd className="mt-1 text-navy-600">Everything you pay above the amount you borrowed, over the full tenure.</dd>
            </div>
            <div>
              <dt className="font-semibold">Upfront charges</dt>
              <dd className="mt-1 text-navy-600">Processing fee, documentation and other costs taken at the start, so you receive less than you repay.</dd>
            </div>
            <div>
              <dt className="font-semibold">Total borrowing cost</dt>
              <dd className="mt-1 text-navy-600">Interest plus upfront charges. This is the number to compare between offers.</dd>
            </div>
            <div>
              <dt className="font-semibold">Effective rate</dt>
              <dd className="mt-1 text-navy-600">The yearly rate that matches what you receive and what you repay. It is higher than the advertised rate whenever fees apply.</dd>
            </div>
          </dl>
        </div>
      </section>
    </>
  )
}
