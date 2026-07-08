import React from 'react'
import { motion } from 'framer-motion'

interface CardProps {
  children: React.ReactNode
  className?: string
  hover?: boolean
  onClick?: () => void
  as?: 'div'
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

const paddingMap = {
  none: '',
  sm: 'p-3',
  md: 'p-5',
  lg: 'p-7',
}

export default function Card({ children, className = '', hover = false, onClick, padding = 'md' }: CardProps) {
  return (
    <motion.div
      onClick={onClick}
      whileHover={hover ? { y: -3, boxShadow: '0 20px 40px -12px rgba(94,23,235,0.18)' } : undefined}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      className={`bg-white dark:bg-slate-900 rounded-2xl shadow-card border border-gray-100 dark:border-slate-800 ${paddingMap[padding]} ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {children}
    </motion.div>
  )
}
