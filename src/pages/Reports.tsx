import { Printer, Download } from 'lucide-react'
import { useData } from '../context/DataContext'
import { useToast } from '../context/ToastContext'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import { formatCurrency, formatDate } from '../lib/format'
import { downloadTextFile } from '../lib/csv'

export default function Reports() {
  const { orders, riskCounts, predictedRtoPct, estimatedFinancialLoss, moneySavedThroughAI, cityWiseRisk, executiveSummary } = useData()
  const { showToast } = useToast()

  const bestCities = [...cityWiseRisk].sort((a, b) => a.avgRisk - b.avgRisk).slice(0, 5)
  const worstCities = [...cityWiseRisk].slice(0, 5)

  const recommendations = [
    'Prioritize prepaid conversion incentives for High risk COD orders above ₹2,000.',
    `Increase manual verification calls for orders in ${worstCities[0]?.city ?? 'high-risk cities'}.`,
    'Deploy higher-rated delivery partners to Rural and Semi-Urban zones.',
    'Introduce OTP-based delivery confirmation for repeat-return customers.',
    'Delay non-essential dispatches during active rainy-weather advisories.',
  ]

  const handleDownload = () => {
    const lines = [
      'COD SHIELD AI — SMART REPORT',
      `Generated: ${formatDate(new Date().toISOString())}`,
      '',
      `Total Orders Analyzed: ${orders.length}`,
      `Overall Predicted RTO %: ${predictedRtoPct}%`,
      `High Risk Orders: ${riskCounts.High}`,
      `Medium Risk Orders: ${riskCounts.Medium}`,
      `Low Risk Orders: ${riskCounts.Low}`,
      `Estimated Financial Loss: ${formatCurrency(estimatedFinancialLoss)}`,
      `Potential Savings via AI: ${formatCurrency(moneySavedThroughAI)}`,
      '',
      `Highest Risk City: ${worstCities[0]?.city ?? 'N/A'} (${worstCities[0]?.avgRisk ?? 0}% avg risk)`,
      `Best Performing City: ${bestCities[0]?.city ?? 'N/A'} (${bestCities[0]?.avgRisk ?? 0}% avg risk)`,
      '',
      'EXECUTIVE SUMMARY',
      executiveSummary,
      '',
      'OPERATIONAL RECOMMENDATIONS',
      ...recommendations.map((r, i) => `${i + 1}. ${r}`),
    ]
    downloadTextFile(`cod-shield-report-${Date.now()}.txt`, lines.join('\n'), 'text/plain')
    showToast('Report exported and downloaded.', 'success')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">Smart Reports</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Executive-ready snapshot of COD risk performance.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" icon={<Printer size={16} />} onClick={() => window.print()}>
            Print Report
          </Button>
          <Button icon={<Download size={16} />} onClick={handleDownload}>
            Download Report
          </Button>
        </div>
      </div>

      <Card className="print:shadow-none print:border-none" padding="lg">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100 dark:border-slate-800">
          <div>
            <h3 className="text-xl font-extrabold text-gray-900 dark:text-white">COD Shield AI — Smart Report</h3>
            <p className="text-xs text-gray-400 mt-1">Generated {formatDate(new Date().toISOString())}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-primary-500 flex items-center justify-center text-white font-bold">CS</div>
        </div>

        <div className="grid sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-gray-50 dark:bg-slate-800 rounded-xl p-4 text-center">
            <p className="text-xs text-gray-400">Overall RTO %</p>
            <p className="text-2xl font-extrabold text-red-500 mt-1">{predictedRtoPct}%</p>
          </div>
          <div className="bg-gray-50 dark:bg-slate-800 rounded-xl p-4 text-center">
            <p className="text-xs text-gray-400">Potential Loss</p>
            <p className="text-lg font-extrabold text-amber-500 mt-1">{formatCurrency(estimatedFinancialLoss)}</p>
          </div>
          <div className="bg-gray-50 dark:bg-slate-800 rounded-xl p-4 text-center">
            <p className="text-xs text-gray-400">Potential Savings</p>
            <p className="text-lg font-extrabold text-emerald-500 mt-1">{formatCurrency(moneySavedThroughAI)}</p>
          </div>
          <div className="bg-gray-50 dark:bg-slate-800 rounded-xl p-4 text-center">
            <p className="text-xs text-gray-400">Orders Analyzed</p>
            <p className="text-2xl font-extrabold text-primary-500 mt-1">{orders.length}</p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-6 mb-8">
          <div>
            <h4 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Highest Risk Areas</h4>
            <ul className="space-y-2">
              {worstCities.map((c) => (
                <li key={c.city} className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-300">{c.city}</span>
                  <span className="font-semibold text-red-500">{c.avgRisk}%</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Best Performing Cities</h4>
            <ul className="space-y-2">
              {bestCities.map((c) => (
                <li key={c.city} className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-300">{c.city}</span>
                  <span className="font-semibold text-emerald-500">{c.avgRisk}%</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mb-8">
          <h4 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Executive Summary</h4>
          <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{executiveSummary}</p>
        </div>

        <div>
          <h4 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Operational Recommendations</h4>
          <ul className="space-y-2 list-disc list-inside">
            {recommendations.map((r, i) => (
              <li key={i} className="text-sm text-gray-600 dark:text-gray-300">
                {r}
              </li>
            ))}
          </ul>
        </div>
      </Card>
    </div>
  )
}
