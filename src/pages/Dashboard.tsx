import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Package, ShieldAlert, AlertTriangle, ShieldCheck, TrendingDown, IndianRupee, Sparkles, PieChart as PieIcon } from 'lucide-react'
import { useData } from '../context/DataContext'
import KpiCard from '../components/ui/KpiCard'
import Card from '../components/ui/Card'
import { RiskBadge } from '../components/ui/Badge'
import LineChartCard from '../components/charts/LineChartCard'
import BarChartCard from '../components/charts/BarChartCard'
import PieChartCard from '../components/charts/PieChartCard'
import { KpiSkeleton, ChartSkeleton } from '../components/ui/Skeleton'
import { formatCurrency, formatDate } from '../lib/format'
import EmptyState from '../components/ui/EmptyState'

export default function Dashboard() {
  const {
    loading,
    orders,
    todaysOrders,
    riskCounts,
    predictedRtoPct,
    estimatedFinancialLoss,
    moneySavedThroughAI,
    dailyRtoTrend,
    cityWiseRisk,
    categoryWiseRisk,
    codVsPrepaid,
    topRiskReasons,
  } = useData()
  const navigate = useNavigate()

  const recent = [...orders]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 9)

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">Operations Overview</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Showing insights across {orders.length} tracked orders &middot; last updated {formatDate(new Date().toISOString())}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <KpiSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard icon={<Package size={18} />} label="Today's Orders" value={String(todaysOrders.length)} accent="primary" />
          <KpiCard icon={<ShieldAlert size={18} />} label="High Risk Orders" value={String(riskCounts.High)} accent="red" />
          <KpiCard icon={<AlertTriangle size={18} />} label="Medium Risk Orders" value={String(riskCounts.Medium)} accent="amber" />
          <KpiCard icon={<ShieldCheck size={18} />} label="Low Risk Orders" value={String(riskCounts.Low)} accent="green" />
          <KpiCard icon={<TrendingDown size={18} />} label="Predicted RTO %" value={`${predictedRtoPct}%`} accent="red" />
          <KpiCard icon={<IndianRupee size={18} />} label="Estimated Financial Loss" value={formatCurrency(estimatedFinancialLoss)} accent="amber" />
          <KpiCard icon={<Sparkles size={18} />} label="Money Saved Through AI" value={formatCurrency(moneySavedThroughAI)} accent="green" />
          <KpiCard
            icon={<PieIcon size={18} />}
            label="Risk Distribution"
            value={`${orders.length ? Math.round((riskCounts.High / orders.length) * 100) : 0}% High`}
            accent="primary"
          />
        </div>
      )}

      {loading ? (
        <div className="grid lg:grid-cols-2 gap-5">
          <ChartSkeleton />
          <ChartSkeleton />
          <ChartSkeleton />
          <ChartSkeleton />
        </div>
      ) : orders.length === 0 ? (
        <Card>
          <EmptyState
            title="No orders yet"
            description="Create a new prediction or load demo data from Settings to see live analytics here."
            action={
              <button onClick={() => navigate('/predict/new')} className="text-primary-600 font-medium text-sm">
                Create your first prediction &rarr;
              </button>
            }
          />
        </Card>
      ) : (
        <>
          <div className="grid lg:grid-cols-2 gap-5">
            <LineChartCard title="Daily RTO Trend" subtitle="Last 14 days" data={dailyRtoTrend} dataKey="rtoPct" xKey="label" />
            <BarChartCard
              title="City-wise Risk"
              subtitle="Average risk score by city"
              data={cityWiseRisk.slice(0, 8)}
              dataKey="avgRisk"
              xKey="city"
              colorByValue
            />
            <BarChartCard
              title="Category-wise Risk"
              subtitle="Average risk score by product category"
              data={categoryWiseRisk}
              dataKey="avgRisk"
              xKey="category"
              colorByValue
            />
            <PieChartCard title="COD vs Prepaid" subtitle="Order volume by payment type" data={codVsPrepaid} />
          </div>

          <Card>
            <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Top Risk Reasons</h3>
            <div className="space-y-3">
              {topRiskReasons.map((r, idx) => {
                const max = topRiskReasons[0]?.count || 1
                return (
                  <div key={r.reason} className="flex items-center gap-3">
                    <span className="text-xs w-5 text-gray-400 font-semibold">{idx + 1}</span>
                    <div className="flex-1">
                      <p className="text-sm text-gray-700 dark:text-gray-200">{r.reason}</p>
                      <div className="h-1.5 bg-gray-100 dark:bg-slate-800 rounded-full mt-1.5 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${(r.count / max) * 100}%` }}
                          transition={{ duration: 0.6 }}
                          className="h-full bg-primary-500 rounded-full"
                        />
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">{r.count}</span>
                  </div>
                )
              })}
            </div>
          </Card>

          <Card padding="none">
            <div className="p-5 pb-0 flex items-center justify-between">
              <h3 className="font-semibold text-gray-800 dark:text-gray-100">Recent Predictions</h3>
              <button onClick={() => navigate('/orders')} className="text-xs font-medium text-primary-600 dark:text-primary-400">
                View all &rarr;
              </button>
            </div>
            <div className="overflow-x-auto mt-3">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 dark:text-gray-400 text-xs border-t border-gray-100 dark:border-slate-800">
                    <th className="px-5 py-2.5 font-medium">Customer</th>
                    <th className="px-5 py-2.5 font-medium">City</th>
                    <th className="px-5 py-2.5 font-medium">Category</th>
                    <th className="px-5 py-2.5 font-medium">Value</th>
                    <th className="px-5 py-2.5 font-medium">Risk</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((o) => (
                    <tr
                      key={o.id}
                      onClick={() => navigate(`/orders/${o.id}`)}
                      className="border-t border-gray-100 dark:border-slate-800 cursor-pointer hover:bg-primary-50/50 dark:hover:bg-primary-900/10"
                    >
                      <td className="px-5 py-3 font-medium text-gray-800 dark:text-gray-100">{o.customerName}</td>
                      <td className="px-5 py-3 text-gray-600 dark:text-gray-300">{o.city}</td>
                      <td className="px-5 py-3 text-gray-600 dark:text-gray-300">{o.category}</td>
                      <td className="px-5 py-3 text-gray-600 dark:text-gray-300">{formatCurrency(o.orderValue)}</td>
                      <td className="px-5 py-3">
                        <RiskBadge category={o.prediction.riskCategory} size="sm" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="h-4" />
          </Card>
        </>
      )}
    </div>
  )
}
