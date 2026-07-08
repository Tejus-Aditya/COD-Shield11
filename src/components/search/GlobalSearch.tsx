import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, User, MapPin, Package, X } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { RiskBadge } from '../ui/Badge'

interface SearchResult {
  id: string
  type: 'order' | 'customer' | 'city' | 'category'
  title: string
  subtitle: string
  onSelect: () => void
}

export default function GlobalSearch({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const { orders } = useData()
  const navigate = useNavigate()

  useEffect(() => {
    if (!open) setQuery('')
  }, [open])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  const results = useMemo<SearchResult[]>(() => {
    if (!query.trim()) return []
    const q = query.toLowerCase()
    const out: SearchResult[] = []

    orders.slice(0, 500).forEach((o) => {
      if (
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.phone.includes(q) ||
        o.city.toLowerCase().includes(q) ||
        o.category.toLowerCase().includes(q)
      ) {
        out.push({
          id: `order-${o.id}`,
          type: 'order',
          title: `${o.customerName} — ${o.id}`,
          subtitle: `${o.city} · ${o.category} · ₹${o.orderValue}`,
          onSelect: () => {
            navigate(`/orders/${o.id}`)
            onClose()
          },
        })
      }
    })

    const seenCities = new Set<string>()
    orders.forEach((o) => {
      if (o.city.toLowerCase().includes(q) && !seenCities.has(o.city)) {
        seenCities.add(o.city)
        out.push({
          id: `city-${o.city}`,
          type: 'city',
          title: o.city,
          subtitle: `${o.state} · View orders`,
          onSelect: () => {
            navigate('/orders')
            onClose()
          },
        })
      }
    })

    const seenCats = new Set<string>()
    orders.forEach((o) => {
      if (o.category.toLowerCase().includes(q) && !seenCats.has(o.category)) {
        seenCats.add(o.category)
        out.push({
          id: `cat-${o.category}`,
          type: 'category',
          title: o.category,
          subtitle: 'Product category · View orders',
          onSelect: () => {
            navigate('/orders')
            onClose()
          },
        })
      }
    })

    return out.slice(0, 20)
  }, [query, orders, navigate, onClose])

  const iconFor = (type: SearchResult['type']) => {
    switch (type) {
      case 'order':
        return Package
      case 'customer':
        return User
      case 'city':
        return MapPin
      default:
        return Search
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[95] flex items-start justify-center pt-24 px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            className="relative w-full max-w-xl glass rounded-2xl shadow-soft overflow-hidden"
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-200/50 dark:border-slate-700/50">
              <Search size={18} className="text-gray-400" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search orders, customers, cities, categories..."
                className="flex-1 bg-transparent outline-none text-sm text-gray-800 dark:text-gray-100"
              />
              <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 dark:bg-slate-800 text-gray-400">ESC</kbd>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                <X size={16} />
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto scrollbar-thin">
              {query.trim() === '' ? (
                <p className="text-sm text-gray-400 text-center py-10">Start typing to search across your data...</p>
              ) : results.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-10">No results for "{query}"</p>
              ) : (
                results.map((r) => {
                  const Icon = iconFor(r.type)
                  return (
                    <button
                      key={r.id}
                      onClick={r.onSelect}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-primary-50 dark:hover:bg-primary-900/20 text-left"
                    >
                      <div className="w-8 h-8 rounded-lg bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center text-primary-500 shrink-0">
                        <Icon size={15} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate">{r.title}</p>
                        <p className="text-xs text-gray-400 truncate">{r.subtitle}</p>
                      </div>
                      {r.type === 'order' && (
                        <RiskBadge
                          size="sm"
                          category={orders.find((o) => `order-${o.id}` === r.id)?.prediction.riskCategory ?? 'Low'}
                        />
                      )}
                    </button>
                  )
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
