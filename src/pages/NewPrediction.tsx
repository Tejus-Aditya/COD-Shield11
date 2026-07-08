import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Wand2, Zap } from 'lucide-react'
import type { DeliveryZone, OrderInput, PaymentType, Prediction } from '../types'
import { predictRisk } from '../lib/predictionEngine'
import { generateOrderInput, CATEGORIES, CITIES } from '../lib/mockData'
import { useData } from '../context/DataContext'
import { useToast } from '../context/ToastContext'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Toggle from '../components/ui/Toggle'
import EmptyState from '../components/ui/EmptyState'
import GaugeMeter from '../components/charts/GaugeMeter'
import TopFactorsBar from '../components/charts/TopFactorsBar'
import SuggestedActionCard from '../components/ui/SuggestedActionCard'
import { RiskBadge } from '../components/ui/Badge'
import { formatPercent } from '../lib/format'

const DEFAULT_FORM: OrderInput = {
  customerName: '',
  phone: '',
  pincode: '',
  city: '',
  state: '',
  orderValue: 1499,
  paymentType: 'COD',
  category: CATEGORIES[0],
  productPrice: 1499,
  orderHistoryCount: 2,
  previousReturns: 0,
  cancelledOrders: 0,
  deliveryAttempts: 1,
  distanceKm: 12,
  zone: 'Urban',
  partnerRating: 4.2,
  festivalSeason: false,
  rainyWeather: false,
  fragile: false,
  express: false,
}

function Field({ label, children, error }: { label: string; children: React.ReactNode; error?: string }) {
  return (
    <div>
      <label className="text-xs font-medium text-gray-600 dark:text-gray-300 block mb-1">{label}</label>
      {children}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  )
}

const inputCls =
  'w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 text-gray-800 dark:text-gray-100'

export default function NewPrediction() {
  const [form, setForm] = useState<OrderInput>(DEFAULT_FORM)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [prediction, setPrediction] = useState<Prediction | null>(null)
  const { addOrder } = useData()
  const { showToast } = useToast()

  const set = <K extends keyof OrderInput>(key: K, value: OrderInput[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
  }

  const fillSample = () => {
    setForm(generateOrderInput())
    showToast('Sample order data filled in.', 'info')
  }

  const validate = (): boolean => {
    const next: Record<string, string> = {}
    if (!form.customerName.trim()) next.customerName = 'Required'
    if (!/^\d{10}$/.test(form.phone.replace(/\D/g, ''))) next.phone = 'Enter a valid 10-digit phone'
    if (!/^\d{4,6}$/.test(form.pincode)) next.pincode = 'Enter a valid pincode'
    if (!form.city.trim()) next.city = 'Required'
    if (!form.state.trim()) next.state = 'Required'
    if (form.orderValue <= 0) next.orderValue = 'Must be greater than 0'
    if (form.productPrice <= 0) next.productPrice = 'Must be greater than 0'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    setPrediction(null)
    await new Promise((r) => setTimeout(r, 850 + Math.random() * 350))
    const result = predictRisk(form)
    setPrediction(result)
    addOrder(form, result)
    setLoading(false)
    showToast(`Prediction complete: ${result.riskCategory} risk (${result.riskScore}%)`, result.riskCategory === 'High' ? 'warning' : 'success')
  }

  return (
    <div className="grid lg:grid-cols-2 gap-6 items-start">
      <Card>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Order Details</h2>
          <Button variant="secondary" size="sm" icon={<Wand2 size={14} />} type="button" onClick={fillSample}>
            Fill Sample
          </Button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Customer Name" error={errors.customerName}>
              <input className={inputCls} value={form.customerName} onChange={(e) => set('customerName', e.target.value)} placeholder="Priya Sharma" />
            </Field>
            <Field label="Phone" error={errors.phone}>
              <input className={inputCls} value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="9876543210" />
            </Field>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <Field label="Pincode" error={errors.pincode}>
              <input className={inputCls} value={form.pincode} onChange={(e) => set('pincode', e.target.value)} placeholder="560001" />
            </Field>
            <Field label="City" error={errors.city}>
              <input list="city-list" className={inputCls} value={form.city} onChange={(e) => set('city', e.target.value)} placeholder="Bengaluru" />
              <datalist id="city-list">
                {CITIES.map((c) => (
                  <option key={c.city} value={c.city} />
                ))}
              </datalist>
            </Field>
            <Field label="State" error={errors.state}>
              <input className={inputCls} value={form.state} onChange={(e) => set('state', e.target.value)} placeholder="Karnataka" />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Order Value (₹)" error={errors.orderValue}>
              <input type="number" className={inputCls} value={form.orderValue} onChange={(e) => set('orderValue', Number(e.target.value))} />
            </Field>
            <Field label="Payment Type">
              <select className={inputCls} value={form.paymentType} onChange={(e) => set('paymentType', e.target.value as PaymentType)}>
                <option value="COD">COD</option>
                <option value="Prepaid">Prepaid</option>
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Product Category">
              <select className={inputCls} value={form.category} onChange={(e) => set('category', e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Product Price (₹)" error={errors.productPrice}>
              <input type="number" className={inputCls} value={form.productPrice} onChange={(e) => set('productPrice', Number(e.target.value))} />
            </Field>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <Field label="Order History Count">
              <input type="number" min={0} className={inputCls} value={form.orderHistoryCount} onChange={(e) => set('orderHistoryCount', Number(e.target.value))} />
            </Field>
            <Field label="Previous Returns">
              <input type="number" min={0} className={inputCls} value={form.previousReturns} onChange={(e) => set('previousReturns', Number(e.target.value))} />
            </Field>
            <Field label="Cancelled Orders">
              <input type="number" min={0} className={inputCls} value={form.cancelledOrders} onChange={(e) => set('cancelledOrders', Number(e.target.value))} />
            </Field>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <Field label="Delivery Attempts">
              <input type="number" min={1} className={inputCls} value={form.deliveryAttempts} onChange={(e) => set('deliveryAttempts', Number(e.target.value))} />
            </Field>
            <Field label="Distance (km)">
              <input type="number" min={0} className={inputCls} value={form.distanceKm} onChange={(e) => set('distanceKm', Number(e.target.value))} />
            </Field>
            <Field label="Delivery Zone">
              <select className={inputCls} value={form.zone} onChange={(e) => set('zone', e.target.value as DeliveryZone)}>
                <option value="Urban">Urban</option>
                <option value="Semi-Urban">Semi-Urban</option>
                <option value="Rural">Rural</option>
              </select>
            </Field>
          </div>

          <Field label={`Delivery Partner Rating: ${form.partnerRating.toFixed(1)} / 5`}>
            <input
              type="range"
              min={1}
              max={5}
              step={0.1}
              value={form.partnerRating}
              onChange={(e) => set('partnerRating', Number(e.target.value))}
              className="w-full accent-primary-500"
            />
          </Field>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <Toggle checked={form.festivalSeason} onChange={(v) => set('festivalSeason', v)} label="Festival Season" />
            <Toggle checked={form.rainyWeather} onChange={(v) => set('rainyWeather', v)} label="Rainy Weather" />
            <Toggle checked={form.fragile} onChange={(v) => set('fragile', v)} label="Fragile Product" />
            <Toggle checked={form.express} onChange={(v) => set('express', v)} label="Express Delivery" />
          </div>

          <Button type="submit" fullWidth size="lg" loading={loading} icon={<Zap size={18} />}>
            {loading ? 'AI Analyzing...' : 'Predict Risk'}
          </Button>
        </form>
      </Card>

      <div className="lg:sticky lg:top-20">
        <AnimatePresence mode="wait">
          {!prediction && !loading && (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Card>
                <EmptyState
                  icon={<Sparkles size={26} />}
                  title="Awaiting order details"
                  description="Fill out the order form and click Predict Risk to see the AI-generated risk assessment here."
                />
              </Card>
            </motion.div>
          )}

          {loading && (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Card>
                <div className="flex flex-col items-center py-16 gap-4">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }}
                    className="w-12 h-12 rounded-full border-4 border-primary-100 border-t-primary-500"
                  />
                  <p className="text-sm text-gray-500 dark:text-gray-400">AI is analyzing risk factors...</p>
                </div>
              </Card>
            </motion.div>
          )}

          {prediction && !loading && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="space-y-5"
            >
              <Card className="flex flex-col items-center text-center">
                <GaugeMeter value={prediction.riskScore} label="Risk Score" />
                <div className="flex items-center gap-3 mt-2">
                  <RiskBadge category={prediction.riskCategory} />
                  <span className="text-xs text-gray-400">Confidence: {formatPercent(prediction.confidence)}</span>
                </div>
                <div className="grid grid-cols-2 gap-4 w-full mt-5">
                  <div className="bg-gray-50 dark:bg-slate-800 rounded-xl p-3">
                    <p className="text-xs text-gray-400">RTO Probability</p>
                    <p className="text-lg font-bold text-red-500">{formatPercent(prediction.rtoProbability)}</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-slate-800 rounded-xl p-3">
                    <p className="text-xs text-gray-400">Delivery Success</p>
                    <p className="text-lg font-bold text-emerald-500">{formatPercent(prediction.deliverySuccessProbability)}</p>
                  </div>
                </div>
              </Card>

              <Card>
                <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Why this score?</h3>
                <ul className="space-y-2">
                  {prediction.reasons.map((r, i) => (
                    <li key={i} className="text-sm text-gray-600 dark:text-gray-300 flex gap-2">
                      <span className="text-primary-500 mt-0.5">•</span> {r}
                    </li>
                  ))}
                </ul>
              </Card>

              <Card>
                <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Top Contributing Factors</h3>
                <TopFactorsBar factors={prediction.topFactors} />
              </Card>

              <Card>
                <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Suggested Actions</h3>
                <div className="grid sm:grid-cols-2 gap-3">
                  {prediction.suggestedActions.map((a, i) => (
                    <SuggestedActionCard key={i} action={a} />
                  ))}
                </div>
              </Card>

              <Card className="bg-primary-50/60 dark:bg-primary-900/20 border-primary-100 dark:border-primary-900">
                <h3 className="font-semibold text-primary-700 dark:text-primary-300 mb-2 flex items-center gap-2">
                  <Sparkles size={16} /> AI Explanation
                </h3>
                <p className="text-sm text-gray-700 dark:text-gray-200 leading-relaxed">{prediction.aiExplanation}</p>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
