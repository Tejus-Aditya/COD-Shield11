import { motion } from 'framer-motion'

function colorForValue(value: number): string {
  if (value <= 35) return '#10b981'
  if (value <= 65) return '#f59e0b'
  return '#ef4444'
}

export default function GaugeMeter({
  value,
  label,
  size = 220,
}: {
  value: number
  label?: string
  size?: number
}) {
  const clamped = Math.max(0, Math.min(100, value))
  const radius = size / 2 - 18
  const circumference = Math.PI * radius // semi-circle
  const offset = circumference * (1 - clamped / 100)
  const color = colorForValue(clamped)
  const cx = size / 2
  const cy = size / 2

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size / 2 + 30} viewBox={`0 0 ${size} ${size / 2 + 30}`}>
        <path
          d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
          fill="none"
          stroke="currentColor"
          className="text-gray-200 dark:text-slate-700"
          strokeWidth={16}
          strokeLinecap="round"
        />
        <motion.path
          d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
          fill="none"
          stroke={color}
          strokeWidth={16}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
        <text x={cx} y={cy - 6} textAnchor="middle" className="fill-gray-900 dark:fill-white" style={{ fontSize: size * 0.16, fontWeight: 800 }}>
          {Math.round(clamped)}%
        </text>
        {label && (
          <text x={cx} y={cy + 18} textAnchor="middle" className="fill-gray-400 dark:fill-gray-400" style={{ fontSize: 12 }}>
            {label}
          </text>
        )}
      </svg>
    </div>
  )
}
