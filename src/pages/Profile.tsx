import { useState } from 'react'
import { Moon, Save, Sun } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { useToast } from '../context/ToastContext'
import { storage } from '../lib/storage'
import type { UserPreferences } from '../types'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Toggle from '../components/ui/Toggle'

export default function Profile() {
  const { user } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const { showToast } = useToast()
  const [prefs, setPrefs] = useState<UserPreferences>(storage.getPreferences())

  const save = () => {
    storage.setPreferences(prefs)
    showToast('Profile preferences saved.', 'success')
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">Profile</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage your account and personal preferences.</p>
      </div>

      <Card className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-primary-500 text-white flex items-center justify-center text-xl font-bold">
          {user?.initials}
        </div>
        <div>
          <p className="font-bold text-gray-900 dark:text-white text-lg">{user?.name}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">{user?.email}</p>
          <p className="text-xs text-primary-600 dark:text-primary-400 font-medium mt-1">{user?.role}</p>
        </div>
      </Card>

      <Card>
        <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Preferences</h3>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-gray-600 dark:text-gray-300 block mb-1">Default Dashboard View</label>
            <select
              value={prefs.defaultDashboardView}
              onChange={(e) => setPrefs((p) => ({ ...p, defaultDashboardView: e.target.value as UserPreferences['defaultDashboardView'] }))}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            >
              <option value="summary">Summary</option>
              <option value="detailed">Detailed</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 dark:text-gray-300 block mb-1">Email Digest Frequency</label>
            <select
              value={prefs.emailDigestFrequency}
              onChange={(e) => setPrefs((p) => ({ ...p, emailDigestFrequency: e.target.value as UserPreferences['emailDigestFrequency'] }))}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="never">Never</option>
            </select>
          </div>
          <Toggle checked={theme === 'dark'} onChange={toggleTheme} label={`Dark Mode ${theme === 'dark' ? '(On)' : '(Off)'}`} />
        </div>
      </Card>

      <Card>
        <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Notification Settings</h3>
        <div className="space-y-3">
          <Toggle checked={prefs.notifyHighRisk} onChange={(v) => setPrefs((p) => ({ ...p, notifyHighRisk: v }))} label="High-risk order alerts" />
          <Toggle checked={prefs.notifyRtoSpike} onChange={(v) => setPrefs((p) => ({ ...p, notifyRtoSpike: v }))} label="RTO spike alerts" />
          <Toggle checked={prefs.notifyWeather} onChange={(v) => setPrefs((p) => ({ ...p, notifyWeather: v }))} label="Weather impact alerts" />
          <Toggle checked={prefs.notifyAiTips} onChange={(v) => setPrefs((p) => ({ ...p, notifyAiTips: v }))} label="AI recommendation tips" />
        </div>
      </Card>

      <Button icon={<Save size={16} />} onClick={save}>
        Save Changes
      </Button>
    </div>
  )
}
