import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import Card from '../ui/Card'

export default function BarChartCard({
  title,
  data,
  dataKey,
  xKey = 'label',
  color = '#5E17EB',
  subtitle,
  height = 260,
  layout = 'vertical',
  colorByValue = false,
}: {
  title: string
  data: Record<string, unknown>[]
  dataKey: string
  xKey?: string
  color?: string
  subtitle?: string
  height?: number
  layout?: 'vertical' | 'horizontal'
  colorByValue?: boolean
}) {
  const colorFor = (v: number) => (v > 65 ? '#ef4444' : v > 35 ? '#f59e0b' : '#10b981')
  return (
    <Card>
      <div className="mb-3">
        <h3 className="font-semibold text-gray-800 dark:text-gray-100">{title}</h3>
        {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
      </div>
      <ResponsiveContainer width="100%" height={height}>
        {layout === 'horizontal' ? (
          <BarChart data={data} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-gray-100 dark:stroke-slate-800" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 11 }} stroke="#9ca3af" />
            <YAxis type="category" dataKey={xKey} tick={{ fontSize: 11 }} stroke="#9ca3af" width={110} />
            <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', fontSize: 13 }} />
            <Bar dataKey={dataKey} radius={[0, 6, 6, 0]}>
              {data.map((entry, idx) => (
                <Cell key={idx} fill={colorByValue ? colorFor(Number(entry[dataKey])) : color} />
              ))}
            </Bar>
          </BarChart>
        ) : (
          <BarChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-gray-100 dark:stroke-slate-800" />
            <XAxis dataKey={xKey} tick={{ fontSize: 11 }} stroke="#9ca3af" interval={0} angle={-20} textAnchor="end" height={60} />
            <YAxis tick={{ fontSize: 11 }} stroke="#9ca3af" />
            <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', fontSize: 13 }} />
            <Bar dataKey={dataKey} radius={[6, 6, 0, 0]}>
              {data.map((entry, idx) => (
                <Cell key={idx} fill={colorByValue ? colorFor(Number(entry[dataKey])) : color} />
              ))}
            </Bar>
          </BarChart>
        )}
      </ResponsiveContainer>
    </Card>
  )
}
