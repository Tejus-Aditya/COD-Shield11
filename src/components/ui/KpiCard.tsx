import React from 'react'
import Card from './Card'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'

export default function KpiCard({
  icon,
  label,
  value,
  delta,
  deltaGood,
  accent = 'primary',
}: {
  icon: React.ReactNode
  label: string
  value: string
  delta?: string
  deltaGood?: boolean
  accent?: 'primary' | 'red' | 'amber' | 'green'
}) {
  const accentClasses: Record<string, string> = {
    primary: 'bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-300',
    red: 'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-300',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-300',
    green: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-300',
  }
  return (
    <Card hover className="relative overflow-hidden">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${accentClasses[accent]}`}>{icon}</div>
      <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{label}</p>
      <p className="text-2xl font-extrabold text-gray-900 dark:text-white mt-1">{value}</p>
      {delta && (
        <p className={`text-xs mt-2 inline-flex items-center gap-1 font-medium ${deltaGood ? 'text-emerald-500' : 'text-red-500'}`}>
          {deltaGood ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
          {delta}
        </p>
      )}
    </Card>
  )
}
