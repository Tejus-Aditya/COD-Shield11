import { motion } from 'framer-motion'
import { TrendingDown, TrendingUp } from 'lucide-react'
import type { TopFactor } from '../../types'

export default function TopFactorsBar({ factors }: { factors: TopFactor[] }) {
  if (factors.length === 0) return <p className="text-sm text-gray-400">No dominant factors identified.</p>
  return (
    <div className="space-y-3">
      {factors.map((f) => (
        <div key={f.factor}>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="flex items-center gap-1.5 text-gray-700 dark:text-gray-200 font-medium">
              {f.direction === 'increases' ? (
                <TrendingUp size={12} className="text-red-500" />
              ) : (
                <TrendingDown size={12} className="text-emerald-500" />
              )}
              {f.factor}
            </span>
            <span className="text-gray-400 font-semibold">{f.weight}%</span>
          </div>
          <div className="h-2 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${f.weight}%` }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
              className={`h-full rounded-full ${f.direction === 'increases' ? 'bg-red-400' : 'bg-emerald-400'}`}
            />
          </div>
        </div>
      ))}
    </div>
  )
}
