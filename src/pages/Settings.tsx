import { useState } from 'react'
import { AlertTriangle, Moon, RotateCcw, Save, Trash2 } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useToast } from '../context/ToastContext'
import { useData } from '../context/DataContext'
import { storage } from '../lib/storage'
import type { AppSettings } from '../types'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Toggle from '../components/ui/Toggle'
import Modal from '../components/ui/Modal'

export default function Settings() {
  const { theme, toggleTheme } = useTheme()
  const { showToast } = useToast()
  const { reseed, clearAllOrders } = useData()
  const [settings, setSettings] = useState<AppSettings>(storage.getSettings())
  const [confirmClear, setConfirmClear] = useState(false)
  const [confirmReseed, setConfirmReseed] = useState(false)

  const save = () => {
    storage.setSettings(settings)
    showToast('Settings saved successfully.', 'success')
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">Settings</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Configure app-wide preferences and risk thresholds.</p>
      </div>

      <Card>
        <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Appearance</h3>
        <div className="space-y-4">
          <Toggle checked={theme === 'dark'} onChange={toggleTheme} label={`Dark Mode ${theme === 'dark' ? '(On)' : '(Off)'}`} />
          <div>
            <label className="text-xs font-medium text-gray-600 dark:text-gray-300 block mb-1">Density</label>
            <select
              value={settings.density}
              onChange={(e) => setSettings((s) => ({ ...s, density: e.target.value as AppSettings['density'] }))}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            >
              <option value="comfortable">Comfortable</option>
              <option value="compact">Compact</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 dark:text-gray-300 block mb-1">Currency Display</label>
            <select
              value={settings.currency}
              onChange={(e) => setSettings((s) => ({ ...s, currency: e.target.value as AppSettings['currency'] }))}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            >
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
            </select>
          </div>
        </div>
      </Card>

      <Card>
        <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">Risk Threshold Cutoffs</h3>
        <div className="space-y-5">
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-gray-500">Low / Medium cutoff</span>
              <span className="font-semibold text-gray-700 dark:text-gray-200">{settings.lowThreshold}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={50}
              value={settings.lowThreshold}
              onChange={(e) => setSettings((s) => ({ ...s, lowThreshold: Number(e.target.value) }))}
              className="w-full accent-emerald-500"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-gray-500">Medium / High cutoff</span>
              <span className="font-semibold text-gray-700 dark:text-gray-200">{settings.mediumThreshold}%</span>
            </div>
            <input
              type="range"
              min={51}
              max={90}
              value={settings.mediumThreshold}
              onChange={(e) => setSettings((s) => ({ ...s, mediumThreshold: Number(e.target.value) }))}
              className="w-full accent-amber-500"
            />
          </div>
          <p className="text-xs text-gray-400">
            Orders scoring 0–{settings.lowThreshold}% are Low risk, {settings.lowThreshold}–{settings.mediumThreshold}% are Medium risk, and above{' '}
            {settings.mediumThreshold}% are High risk. (Applied to new dashboard display context.)
          </p>
        </div>
      </Card>

      <Button icon={<Save size={16} />} onClick={save}>
        Save Settings
      </Button>

      <Card className="border-red-100 dark:border-red-900/40">
        <h3 className="font-semibold text-red-600 dark:text-red-400 mb-1 flex items-center gap-2">
          <AlertTriangle size={16} /> Data Management
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          These actions affect all locally-stored order data for this demo. Use with caution.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" icon={<RotateCcw size={16} />} onClick={() => setConfirmReseed(true)}>
            Reseed Demo Data
          </Button>
          <Button variant="danger" icon={<Trash2 size={16} />} onClick={() => setConfirmClear(true)}>
            Clear All Orders
          </Button>
        </div>
      </Card>

      <Modal
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        title="Clear all orders?"
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmClear(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                clearAllOrders()
                setConfirmClear(false)
              }}
            >
              Yes, clear all
            </Button>
          </>
        }
      >
        <p className="text-sm text-gray-600 dark:text-gray-300">
          This will permanently delete all {`orders`} stored locally in this browser. This action cannot be undone.
        </p>
      </Modal>

      <Modal
        open={confirmReseed}
        onClose={() => setConfirmReseed(false)}
        title="Reseed demo data?"
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmReseed(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                reseed()
                setConfirmReseed(false)
              }}
            >
              Yes, reseed
            </Button>
          </>
        }
      >
        <p className="text-sm text-gray-600 dark:text-gray-300">
          This will replace all current orders with a freshly generated set of realistic demo orders.
        </p>
      </Modal>
    </div>
  )
}
