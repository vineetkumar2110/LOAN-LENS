import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { formatCompactINR, formatINR } from '../utils/format.js'

// Colours carry meaning everywhere: blue = your money, amber = cost, green = saving.
export const COLORS = {
  principal: '#2f6df6',
  interest: '#14233f',
  fees: '#d97706',
  saving: '#059669',
  offerA: '#2f6df6',
  offerB: '#14233f',
  grid: '#e2e9f4',
  axis: '#6585b8',
}

const axisProps = { stroke: COLORS.axis, fontSize: 12, tickLine: false }
const tooltipMoney = (value) => formatINR(value)

// Recharts needs a parent with a fixed height, so every chart sits in a sized box.
function ChartBox({ children, height = 288 }) {
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        {children}
      </ResponsiveContainer>
    </div>
  )
}

/** Donut: how the total you hand over splits into principal, interest and upfront charges. */
export function CostBreakdownChart({ principal, interest, fees }) {
  const data = [
    { name: 'Principal', value: principal, color: COLORS.principal },
    { name: 'Interest', value: interest, color: COLORS.interest },
    ...(fees > 0 ? [{ name: 'Upfront charges', value: fees, color: COLORS.fees }] : []),
  ]
  return (
    <ChartBox>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius="58%" outerRadius="85%" paddingAngle={2} stroke="none">
          {data.map((slice) => (
            <Cell key={slice.name} fill={slice.color} />
          ))}
        </Pie>
        <Tooltip formatter={tooltipMoney} />
        <Legend />
      </PieChart>
    </ChartBox>
  )
}

/** Stacked area: each month's payment split into principal and interest. */
export function PaymentSplitChart({ schedule }) {
  return (
    <ChartBox>
      <AreaChart data={schedule} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid stroke={COLORS.grid} vertical={false} />
        <XAxis dataKey="month" {...axisProps} label={{ value: 'Month', position: 'insideBottom', offset: -2, fontSize: 12, fill: COLORS.axis }} />
        <YAxis {...axisProps} tickFormatter={formatCompactINR} width={56} />
        <Tooltip formatter={tooltipMoney} labelFormatter={(m) => `Month ${m}`} />
        <Legend />
        <Area type="monotone" dataKey="principal" name="Principal" stackId="1" stroke={COLORS.principal} fill={COLORS.principal} fillOpacity={0.85} />
        <Area type="monotone" dataKey="interest" name="Interest" stackId="1" stroke={COLORS.interest} fill={COLORS.interest} fillOpacity={0.85} />
      </AreaChart>
    </ChartBox>
  )
}

/**
 * Outstanding balance over time. `data` rows look like { month, a: 123, b: 456 };
 * `lines` says which keys to draw: [{ key: 'a', name: 'Offer A', color: '#...' }].
 */
export function BalanceChart({ data, lines }) {
  return (
    <ChartBox>
      <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid stroke={COLORS.grid} vertical={false} />
        <XAxis dataKey="month" {...axisProps} label={{ value: 'Month', position: 'insideBottom', offset: -2, fontSize: 12, fill: COLORS.axis }} />
        <YAxis {...axisProps} tickFormatter={formatCompactINR} width={56} />
        <Tooltip formatter={tooltipMoney} labelFormatter={(m) => `Month ${m}`} />
        <Legend />
        {lines.map((line) => (
          <Line key={line.key} type="monotone" dataKey={line.key} name={line.name} stroke={line.color} strokeWidth={2.5} strokeDasharray={line.dashed ? '6 4' : undefined} dot={false} connectNulls={false} />
        ))}
      </LineChart>
    </ChartBox>
  )
}

/** Stacked bars comparing what each offer costs: interest plus upfront charges. */
export function CompareCostChart({ data }) {
  return (
    <ChartBox>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid stroke={COLORS.grid} vertical={false} />
        <XAxis dataKey="name" {...axisProps} />
        <YAxis {...axisProps} tickFormatter={formatCompactINR} width={56} />
        <Tooltip formatter={tooltipMoney} />
        <Legend />
        <Bar dataKey="interest" name="Interest" stackId="cost" fill={COLORS.interest} maxBarSize={90} />
        <Bar dataKey="fees" name="Upfront charges" stackId="cost" fill={COLORS.fees} maxBarSize={90} />
      </BarChart>
    </ChartBox>
  )
}

/** Interest saved for different extra-payment amounts. */
export function SavingsChart({ data }) {
  return (
    <ChartBox>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid stroke={COLORS.grid} vertical={false} />
        <XAxis dataKey="label" {...axisProps} />
        <YAxis {...axisProps} tickFormatter={formatCompactINR} width={56} />
        <Tooltip formatter={tooltipMoney} />
        <Bar dataKey="saved" name="Interest saved" fill={COLORS.saving} maxBarSize={64} />
      </BarChart>
    </ChartBox>
  )
}
