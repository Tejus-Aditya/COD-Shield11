import React from 'react'
import type { RiskCategory } from '../../types'
import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react'

export function Badge({
  children,
  color = 'gray',
  className = '',
}: {
  children: React.ReactNode
  color?: 'gray' | 'purple' | 'green' | 'red' | 'amber' | 'blue'
  className?: string
}) {
  const colors: Record<string, string> = {
    gray: 'bg-gray-100 text-gray-700 dark:bg-slate-800 dark:text-gray-300',
    purple: 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300',
    green: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    red: 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    amber: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    blue: 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  }
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${colors[color]} ${className}`}>
      {children}
    </span>
  )
}

export function RiskBadge({ category, size = 'md' }: { category: RiskCategory; size?: 'sm' | 'md' }) {
  const config: Record<RiskCategory, { color: 'green' | 'amber' | 'red'; Icon: React.ElementType }> = {
    Low: { color: 'green', Icon: CheckCircle2 },
    Medium: { color: 'amber', Icon: AlertTriangle },
    High: { color: 'red', Icon: ShieldAlert },
  }
  const { color, Icon } = config[category]
  return (
    <Badge color={color} className={size === 'sm' ? 'px-2 py-0.5 text-[11px]' : ''}>
      <Icon size={size === 'sm' ? 11 : 13} />
      {category}
    </Badge>
  )
}
