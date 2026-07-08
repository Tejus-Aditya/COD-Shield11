import { useEffect, useState } from 'react'
import { useData } from '../context/DataContext'
import PieChartCard from '../components/charts/PieChartCard'
import BarChartCard from '../components/charts/BarChartCard'
import LineChartCard from '../components/charts/LineChartCard'
import HeatmapGrid from '../components/charts/HeatmapGrid'
import { ChartSkeleton } from '../components/ui/Skeleton'
import { getRiskCounts } from '../lib/aggregates'

export default function RiskAnalytics() {
  const {
    orders,
    topRiskyPincodes,
    categoryWiseRisk,
    dailyRtoTrend,
    deliveryPartnerComparison,
    weatherImpact,
    seasonalImpact,
    heatmapData,
  } = useData()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 400)
    return () => clearTimeout(t)
  }, [])

  const riskCounts = getRiskCounts(orders)
  const riskDistribution = [
    { name: 'High', value: riskCounts.High },
    { name: 'Medium', value: riskCounts.Medium },
    { name: 'Low', value: riskCounts.Low },
  ]

  if (loading) {
    return (
      <div className="grid lg:grid-cols-2 gap-5">
        {Array.from({ length: 8 }).map((_, i) => (
          <ChartSkeleton key={i} />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">Risk Analytics</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Deep-dive analysis across geography, categories, weather, and delivery partners.</p>
      </div>

      <HeatmapGrid
        title="City x Day-of-Week Risk Intensity"
        subtitle="Average risk score for top 8 cities by weekday"
        cities={heatmapData.cities}
        days={heatmapData.days}
        grid={heatmapData.grid}
      />

      <div className="grid lg:grid-cols-2 gap-5">
        <PieChartCard title="Risk Distribution" subtitle="Share of orders by risk category" data={riskDistribution} colors={['#ef4444', '#f59e0b', '#10b981']} />
        <BarChartCard
          title="Top 10 Risky Pincodes"
          subtitle="Highest average risk score"
          data={topRiskyPincodes.map((p) => ({ ...p, label: `${p.pincode}` }))}
          dataKey="avgRisk"
          xKey="pincode"
          layout="horizontal"
          colorByValue
          height={320}
        />
        <BarChartCard
          title="Top Risky Categories"
          subtitle="Average risk score by category"
          data={categoryWiseRisk}
          dataKey="avgRisk"
          xKey="category"
          colorByValue
        />
        <LineChartCard title="30-Day Risk Trend" subtitle="Average RTO % over time" data={dailyRtoTrend} dataKey="rtoPct" xKey="label" />
        <BarChartCard
          title="Delivery Partner Comparison"
          subtitle="Average risk by partner rating bucket"
          data={deliveryPartnerComparison}
          dataKey="avgRisk"
          xKey="label"
          colorByValue
        />
        <BarChartCard title="Weather Impact" subtitle="Rainy vs clear weather average risk" data={weatherImpact} dataKey="avgRisk" xKey="label" colorByValue />
        <BarChartCard
          title="Seasonal Impact"
          subtitle="Festival season vs regular days"
          data={seasonalImpact}
          dataKey="avgRisk"
          xKey="label"
          colorByValue
        />
      </div>
    </div>
  )
}
