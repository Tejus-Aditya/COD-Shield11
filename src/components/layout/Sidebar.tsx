import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  PlusCircle,
  UploadCloud,
  BarChart3,
  Sparkles,
  History,
  FileText,
  Bell,
  User,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useData } from '../../context/DataContext'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/predict/new', label: 'New Prediction', icon: PlusCircle },
  { to: '/predict/bulk', label: 'Bulk Prediction', icon: UploadCloud },
  { to: '/analytics', label: 'Risk Analytics', icon: BarChart3 },
  { to: '/insights', label: 'AI Insights', icon: Sparkles },
  { to: '/orders', label: 'Order History', icon: History },
  { to: '/reports', label: 'Reports', icon: FileText },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
]

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { unreadCount } = useData()
  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center gap-2.5 px-5 py-5">
        <div className="w-9 h-9 rounded-xl bg-primary-500 flex items-center justify-center text-white shadow-soft">
          <ShieldCheck size={20} />
        </div>
        <div>
          <p className="font-extrabold text-gray-900 dark:text-white leading-tight">COD Shield AI</p>
          <p className="text-[11px] text-gray-400 leading-tight">Risk Intelligence</p>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto scrollbar-thin px-3 space-y-1">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors relative ${
                isActive
                  ? 'bg-primary-500 text-white shadow-soft'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-slate-800'
              }`
            }
          >
            <item.icon size={17} />
            <span className="flex-1">{item.label}</span>
            {item.to === '/notifications' && unreadCount > 0 && (
              <span className="bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                {unreadCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 text-[11px] text-gray-400">v1.0.0 · Hackathon Build</div>
    </div>
  )
}

export default function Sidebar({ mobileOpen, onCloseMobile }: { mobileOpen: boolean; onCloseMobile: () => void }) {
  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 border-r border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900">
        <SidebarContent />
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div className="fixed inset-0 z-[80] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="absolute inset-0 bg-black/40" onClick={onCloseMobile} />
            <motion.div
              className="absolute left-0 top-0 bottom-0 w-72 bg-white dark:bg-slate-900 shadow-2xl"
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            >
              <button onClick={onCloseMobile} className="absolute top-4 right-4 text-gray-400">
                <X size={20} />
              </button>
              <SidebarContent onNavigate={onCloseMobile} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
