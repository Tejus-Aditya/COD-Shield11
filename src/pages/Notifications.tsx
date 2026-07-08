import { useNavigate } from 'react-router-dom'
import { ShieldAlert, TrendingUp, CloudRain, Sparkles, Bell, Trash2, CheckCheck } from 'lucide-react'
import { useData } from '../context/DataContext'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import { timeAgo } from '../lib/format'
import type { NotificationType } from '../types'

const ICONS: Record<NotificationType, React.ElementType> = {
  high_risk: ShieldAlert,
  rto_spike: TrendingUp,
  weather: CloudRain,
  ai_recommendation: Sparkles,
  system: Bell,
}

const COLORS: Record<NotificationType, string> = {
  high_risk: 'bg-red-50 text-red-500 dark:bg-red-900/30',
  rto_spike: 'bg-amber-50 text-amber-500 dark:bg-amber-900/30',
  weather: 'bg-blue-50 text-blue-500 dark:bg-blue-900/30',
  ai_recommendation: 'bg-primary-50 text-primary-500 dark:bg-primary-900/30',
  system: 'bg-gray-100 text-gray-500 dark:bg-slate-800',
}

export default function Notifications() {
  const { notifications, markNotificationRead, markAllNotificationsRead, clearAllNotifications } = useData()
  const navigate = useNavigate()

  const sorted = [...notifications].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">Notifications</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{notifications.filter((n) => !n.read).length} unread notifications</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" icon={<CheckCheck size={14} />} onClick={markAllNotificationsRead}>
            Mark all read
          </Button>
          <Button variant="danger" size="sm" icon={<Trash2 size={14} />} onClick={clearAllNotifications}>
            Clear all
          </Button>
        </div>
      </div>

      <Card padding="none">
        {sorted.length === 0 ? (
          <EmptyState icon={<Bell size={26} />} title="You're all caught up" description="No notifications right now. New alerts will appear here as risk conditions change." />
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-slate-800">
            {sorted.map((n) => {
              const Icon = ICONS[n.type]
              return (
                <div
                  key={n.id}
                  onClick={() => {
                    markNotificationRead(n.id)
                    if (n.linkOrderId) navigate(`/orders/${n.linkOrderId}`)
                  }}
                  className={`flex items-start gap-3 px-5 py-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800/50 ${!n.read ? 'bg-primary-50/30 dark:bg-primary-900/10' : ''}`}
                >
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${COLORS[n.type]}`}>
                    <Icon size={16} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">{n.title}</p>
                      {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-primary-500" />}
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{n.message}</p>
                    <p className="text-xs text-gray-400 mt-1">{timeAgo(n.createdAt)}</p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </Card>
    </div>
  )
}
