import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Sparkles, RefreshCcw, Copy, MapPin, Package, IndianRupee, Users, ListOrdered } from 'lucide-react'
import { useData } from '../context/DataContext'
import { useToast } from '../context/ToastContext'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import { RiskBadge } from '../components/ui/Badge'
import { formatCurrency } from '../lib/format'

function InsightCard({ icon, headline, detail }: { icon: React.ReactNode; headline: string; detail: string }) {
  return (
    <Card hover className="flex gap-4">
      <div className="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center text-primary-500 shrink-0">
        {icon}
      </div>
      <div>
        <p className="font-semibold text-gray-800 dark:text-gray-100">{headline}</p>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{detail}</p>
      </div>
    </Card>
  )
}

export default function AIInsights() {
  const { cityWiseRisk, categoryWiseRisk, highValueRiskyOrders, repeatReturnCustomers, topRiskReasons, executiveSummary, regenerateExecutiveSummary } =
    useData()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [copied, setCopied] = useState(false)

  const topCity = cityWiseRisk[0]
  const topCategory = categoryWiseRisk[0]

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(executiveSummary)
      setCopied(true)
      showToast('Executive summary copied to clipboard.', 'success')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      showToast('Could not copy to clipboard.', 'error')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">AI Insights</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Auto-generated intelligence synthesized from your order data.</p>
      </div>

      <Card className="bg-gradient-to-br from-primary-500 to-primary-700 text-white border-none">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold flex items-center gap-2">
            <Sparkles size={18} /> Executive Summary
          </h3>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" className="!border-white/40 !text-white hover:!bg-white/10" icon={<RefreshCcw size={14} />} onClick={regenerateExecutiveSummary}>
              Regenerate
            </Button>
            <Button size="sm" variant="outline" className="!border-white/40 !text-white hover:!bg-white/10" icon={<Copy size={14} />} onClick={handleCopy}>
              {copied ? 'Copied' : 'Copy'}
            </Button>
          </div>
        </div>
        <p className="text-sm leading-relaxed text-primary-50">{executiveSummary}</p>
      </Card>

      <div className="grid md:grid-cols-2 gap-4">
        <InsightCard
          icon={<MapPin size={18} />}
          headline="Highest RTO City"
          detail={topCity ? `${topCity.city} shows the highest average risk score at ${topCity.avgRisk}% across ${topCity.count} orders.` : 'Not enough data yet.'}
        />
        <InsightCard
          icon={<Package size={18} />}
          headline="Highest RTO Category"
          detail={
            topCategory
              ? `${topCategory.category} averages ${topCategory.avgRisk}% risk score across ${topCategory.count} orders — consider tighter COD controls here.`
              : 'Not enough data yet.'
          }
        />
        <InsightCard
          icon={<Users size={18} />}
          headline="Repeat-Return Customers"
          detail={`${repeatReturnCustomers.length} customers flagged with repeat return or order patterns worth monitoring.`}
        />
        <InsightCard
          icon={<ListOrdered size={18} />}
          headline="Most Common Failure Reason"
          detail={topRiskReasons[0] ? `"${topRiskReasons[0].reason}" appears in ${topRiskReasons[0].count} orders.` : 'Not enough data yet.'}
        />
      </div>

      <Card padding="none">
        <div className="p-5 flex items-center gap-2">
          <IndianRupee size={16} className="text-primary-500" />
          <h3 className="font-semibold text-gray-800 dark:text-gray-100">High-Value Risky Orders</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 dark:text-gray-400 text-xs border-t border-gray-100 dark:border-slate-800">
                <th className="px-5 py-2.5 font-medium">Customer</th>
                <th className="px-5 py-2.5 font-medium">City</th>
                <th className="px-5 py-2.5 font-medium">Value</th>
                <th className="px-5 py-2.5 font-medium">Risk</th>
              </tr>
            </thead>
            <tbody>
              {highValueRiskyOrders.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-6 text-center text-gray-400">
                    No high-value risky orders found.
                  </td>
                </tr>
              ) : (
                highValueRiskyOrders.map((o) => (
                  <tr
                    key={o.id}
                    onClick={() => navigate(`/orders/${o.id}`)}
                    className="border-t border-gray-100 dark:border-slate-800 cursor-pointer hover:bg-primary-50/50 dark:hover:bg-primary-900/10"
                  >
                    <td className="px-5 py-3 font-medium text-gray-800 dark:text-gray-100">{o.customerName}</td>
                    <td className="px-5 py-3 text-gray-600 dark:text-gray-300">{o.city}</td>
                    <td className="px-5 py-3 text-gray-600 dark:text-gray-300">{formatCurrency(o.orderValue)}</td>
                    <td className="px-5 py-3">
                      <RiskBadge category={o.prediction.riskCategory} size="sm" />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="h-4" />
      </Card>

      <Card padding="none">
        <div className="p-5">
          <h3 className="font-semibold text-gray-800 dark:text-gray-100">Repeat-Return Customers</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 dark:text-gray-400 text-xs border-t border-gray-100 dark:border-slate-800">
                <th className="px-5 py-2.5 font-medium">Customer</th>
                <th className="px-5 py-2.5 font-medium">City</th>
                <th className="px-5 py-2.5 font-medium">Orders</th>
                <th className="px-5 py-2.5 font-medium">Returns</th>
                <th className="px-5 py-2.5 font-medium">Avg Risk</th>
              </tr>
            </thead>
            <tbody>
              {repeatReturnCustomers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-6 text-center text-gray-400">
                    No repeat-return customers found.
                  </td>
                </tr>
              ) : (
                repeatReturnCustomers.slice(0, 10).map((c) => (
                  <tr key={c.phone} className="border-t border-gray-100 dark:border-slate-800">
                    <td className="px-5 py-3 font-medium text-gray-800 dark:text-gray-100">{c.customerName}</td>
                    <td className="px-5 py-3 text-gray-600 dark:text-gray-300">{c.city}</td>
                    <td className="px-5 py-3 text-gray-600 dark:text-gray-300">{c.orderCount}</td>
                    <td className="px-5 py-3 text-gray-600 dark:text-gray-300">{c.totalReturns}</td>
                    <td className="px-5 py-3 font-semibold text-gray-700 dark:text-gray-200">{c.avgRisk}%</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="h-4" />
      </Card>

      <Card>
        <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Most Common Failure Reasons</h3>
        <ol className="space-y-2">
          {topRiskReasons.map((r, i) => (
            <li key={r.reason} className="flex items-center justify-between text-sm border-b border-gray-50 dark:border-slate-800 pb-2 last:border-0">
              <span className="text-gray-600 dark:text-gray-300">
                <span className="text-gray-400 mr-2">{i + 1}.</span>
                {r.reason}
              </span>
              <span className="font-semibold text-gray-500 dark:text-gray-400">{r.count}</span>
            </li>
          ))}
        </ol>
      </Card>
    </div>
  )
}
