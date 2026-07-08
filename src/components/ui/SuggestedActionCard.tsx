import type { SuggestedAction } from '../../types'
import { Badge } from './Badge'
import { formatCurrency } from '../../lib/format'

export default function SuggestedActionCard({ action }: { action: SuggestedAction }) {
  const impactColor = action.impact === 'High' ? 'red' : action.impact === 'Medium' ? 'amber' : 'gray'
  const difficultyColor = action.difficulty === 'Easy' ? 'green' : action.difficulty === 'Medium' ? 'amber' : 'red'
  return (
    <div className="border border-gray-100 dark:border-slate-800 rounded-xl p-4 hover:border-primary-200 dark:hover:border-primary-800 transition-colors">
      <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 mb-2">{action.action}</p>
      <div className="flex flex-wrap items-center gap-1.5 mb-2">
        <Badge color={impactColor as any}>Impact: {action.impact}</Badge>
        <Badge color={difficultyColor as any}>Effort: {action.difficulty}</Badge>
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400">
        Estimated recovery: <span className="font-semibold text-emerald-600 dark:text-emerald-400">{formatCurrency(action.expectedSavings)}</span>
      </p>
    </div>
  )
}
