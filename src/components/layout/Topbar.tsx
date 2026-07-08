import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Menu, Search, Sun, Moon, Bell, ChevronDown, LogOut, User as UserIcon, Settings as SettingsIcon } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import GlobalSearch from '../search/GlobalSearch'

const TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/predict/new': 'New Prediction',
  '/predict/bulk': 'Bulk Prediction',
  '/analytics': 'Risk Analytics',
  '/insights': 'AI Insights',
  '/orders': 'Order History',
  '/reports': 'Reports',
  '/notifications': 'Notifications',
  '/profile': 'Profile',
  '/settings': 'Settings',
}

export default function Topbar({ onOpenMobileSidebar }: { onOpenMobileSidebar: () => void }) {
  const { theme, toggleTheme } = useTheme()
  const { user, logout } = useAuth()
  const { unreadCount } = useData()
  const location = useLocation()
  const navigate = useNavigate()
  const [searchOpen, setSearchOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const title = TITLES[location.pathname] ?? (location.pathname.startsWith('/orders/') ? 'Order Details' : 'COD Shield AI')

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  return (
    <>
      <header className="sticky top-0 z-40 glass border-b border-gray-100 dark:border-slate-800 px-4 sm:px-6 py-3 flex items-center gap-4">
        <button onClick={onOpenMobileSidebar} className="lg:hidden text-gray-500">
          <Menu size={22} />
        </button>
        <h1 className="text-lg font-bold text-gray-900 dark:text-white hidden sm:block">{title}</h1>

        <button
          onClick={() => setSearchOpen(true)}
          className="flex-1 max-w-sm ml-auto flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 dark:border-slate-700 text-gray-400 text-sm hover:border-primary-300"
        >
          <Search size={15} />
          <span className="hidden sm:inline">Search...</span>
          <kbd className="ml-auto hidden sm:inline text-[10px] px-1.5 py-0.5 rounded bg-gray-100 dark:bg-slate-800">Ctrl K</kbd>
        </button>

        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800"
          title="Toggle theme"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <Link to="/notifications" className="relative p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800">
          <Bell size={18} />
          {unreadCount > 0 && (
            <span className="absolute top-0.5 right-0.5 bg-red-500 text-white text-[9px] font-bold rounded-full min-w-[16px] h-[16px] flex items-center justify-center px-0.5">
              {unreadCount}
            </span>
          )}
        </Link>

        <div className="relative">
          <button onClick={() => setProfileOpen((o) => !o)} className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary-500 text-white flex items-center justify-center text-xs font-bold">
              {user?.initials ?? 'U'}
            </div>
            <ChevronDown size={14} className="text-gray-400 hidden sm:block" />
          </button>
          <AnimatePresence>
            {profileOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)} />
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="absolute right-0 mt-2 w-52 bg-white dark:bg-slate-900 rounded-xl shadow-soft border border-gray-100 dark:border-slate-800 py-2 z-50"
                >
                  <div className="px-4 py-2 border-b border-gray-100 dark:border-slate-800">
                    <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 truncate">{user?.name}</p>
                    <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                  </div>
                  <button
                    onClick={() => {
                      setProfileOpen(false)
                      navigate('/profile')
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800"
                  >
                    <UserIcon size={15} /> Profile
                  </button>
                  <button
                    onClick={() => {
                      setProfileOpen(false)
                      navigate('/settings')
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800"
                  >
                    <SettingsIcon size={15} /> Settings
                  </button>
                  <button
                    onClick={() => {
                      logout()
                      navigate('/login')
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                  >
                    <LogOut size={15} /> Logout
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </header>

      <GlobalSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  )
}
