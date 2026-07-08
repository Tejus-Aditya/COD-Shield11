import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { AppNotification, Order, OrderInput, Prediction } from '../types'
import { storage } from '../lib/storage'
import { seedIfEmpty, generateSeedOrders } from '../lib/mockData'
import {
  generateExecutiveSummary,
  getCategoryWiseRisk,
  getCityWiseRisk,
  getCodVsPrepaid,
  getDailyRtoTrend,
  getDeliveryPartnerComparison,
  getEstimatedFinancialLoss,
  getHeatmapData,
  getHighValueRiskyOrders,
  getMoneySavedThroughAI,
  getPredictedRtoPct,
  getRepeatReturnCustomers,
  getRiskCounts,
  getSeasonalImpact,
  getTodaysOrders,
  getTopRiskReasons,
  getTopRiskyPincodes,
  getWeatherImpact,
} from '../lib/aggregates'
import { useToast } from './ToastContext'

interface DataContextValue {
  orders: Order[]
  loading: boolean
  addOrder: (input: OrderInput, prediction: Prediction) => Order
  addBulkOrders: (items: { input: OrderInput; prediction: Prediction }[]) => Order[]
  reseed: () => void
  clearAllOrders: () => void
  // notifications
  notifications: AppNotification[]
  unreadCount: number
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
  clearAllNotifications: () => void
  // aggregates
  todaysOrders: Order[]
  riskCounts: { High: number; Medium: number; Low: number }
  predictedRtoPct: number
  estimatedFinancialLoss: number
  moneySavedThroughAI: number
  dailyRtoTrend: ReturnType<typeof getDailyRtoTrend>
  cityWiseRisk: ReturnType<typeof getCityWiseRisk>
  categoryWiseRisk: ReturnType<typeof getCategoryWiseRisk>
  codVsPrepaid: ReturnType<typeof getCodVsPrepaid>
  topRiskReasons: ReturnType<typeof getTopRiskReasons>
  topRiskyPincodes: ReturnType<typeof getTopRiskyPincodes>
  deliveryPartnerComparison: ReturnType<typeof getDeliveryPartnerComparison>
  weatherImpact: ReturnType<typeof getWeatherImpact>
  seasonalImpact: ReturnType<typeof getSeasonalImpact>
  repeatReturnCustomers: ReturnType<typeof getRepeatReturnCustomers>
  heatmapData: ReturnType<typeof getHeatmapData>
  highValueRiskyOrders: Order[]
  executiveSummary: string
  regenerateExecutiveSummary: () => void
}

const DataContext = createContext<DataContextValue | undefined>(undefined)

function buildGeneratedNotifications(orders: Order[]): AppNotification[] {
  const notifications: AppNotification[] = []
  const sorted = [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  // High risk orders detected (latest 6)
  const highRisk = sorted.filter((o) => o.prediction.riskCategory === 'High').slice(0, 6)
  highRisk.forEach((o) => {
    notifications.push({
      id: `notif-highrisk-${o.id}`,
      type: 'high_risk',
      title: 'High-risk order detected',
      message: `Order ${o.id} for ${o.customerName} in ${o.city} has a ${o.prediction.riskScore}% RTO risk score.`,
      createdAt: o.createdAt,
      read: false,
      linkOrderId: o.id,
    })
  })

  // RTO spike detection: compare last 7 days vs previous 7 days
  const trend = getDailyRtoTrend(orders, 14)
  const last7 = trend.slice(7)
  const prev7 = trend.slice(0, 7)
  const avg = (arr: typeof trend) => (arr.length ? arr.reduce((s, d) => s + d.rtoPct, 0) / arr.length : 0)
  const last7Avg = avg(last7)
  const prev7Avg = avg(prev7)
  if (prev7Avg > 0 && last7Avg - prev7Avg > 5) {
    notifications.push({
      id: 'notif-rto-spike',
      type: 'rto_spike',
      title: 'Spike in predicted RTO rate',
      message: `Average predicted RTO risk rose from ${prev7Avg.toFixed(1)}% to ${last7Avg.toFixed(1)}% over the last 7 days.`,
      createdAt: new Date().toISOString(),
      read: false,
    })
  }

  // Weather impact
  const weather = getWeatherImpact(orders)
  const rainy = weather.find((w) => w.label === 'Rainy')
  if (rainy && rainy.count > 3 && rainy.avgRisk > 40) {
    notifications.push({
      id: 'notif-weather',
      type: 'weather',
      title: 'Weather may impact deliveries',
      message: `${rainy.count} orders are tagged with rainy weather conditions, averaging ${rainy.avgRisk}% risk. Consider delaying dispatch in affected zones.`,
      createdAt: new Date().toISOString(),
      read: false,
    })
  }

  // AI recommendation
  const riskCounts = getRiskCounts(orders)
  if (riskCounts.High > 0) {
    const saved = getMoneySavedThroughAI(orders)
    notifications.push({
      id: 'notif-ai-tip',
      type: 'ai_recommendation',
      title: 'New AI recommendation available',
      message: `Applying suggested interventions on ${riskCounts.High} high-risk orders could recover up to ₹${saved.toLocaleString('en-IN')}.`,
      createdAt: new Date().toISOString(),
      read: false,
    })
  }

  return notifications
}

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [notifications, setNotifications] = useState<AppNotification[]>([])
  const [summaryVariant, setSummaryVariant] = useState(0)
  const { showToast } = useToast()

  useEffect(() => {
    const seeded = seedIfEmpty()
    setOrders(seeded)
    const t = setTimeout(() => setLoading(false), 400)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (orders.length === 0) return
    const generated = buildGeneratedNotifications(orders)
    const stored = storage.getNotifications()
    const storedMap = new Map(stored.map((n) => [n.id, n]))
    const merged = generated.map((n) => (storedMap.has(n.id) ? { ...n, read: storedMap.get(n.id)!.read } : n))
    // Keep any manually-relevant stored notifications not in generated (rare)
    setNotifications(merged)
    storage.setNotifications(merged)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders.length])

  const persistOrders = useCallback((next: Order[]) => {
    setOrders(next)
    storage.setOrders(next)
  }, [])

  const addOrder = useCallback(
    (input: OrderInput, prediction: Prediction): Order => {
      const newOrder: Order = {
        ...input,
        id: `ORD-${Date.now().toString().slice(-8)}-${Math.floor(Math.random() * 900 + 100)}`,
        createdAt: new Date().toISOString(),
        prediction,
      }
      setOrders((prev) => {
        const next = [newOrder, ...prev]
        storage.setOrders(next)
        return next
      })
      if (prediction.riskCategory === 'High') {
        showToast(`High-risk order flagged for ${input.customerName} (${prediction.riskScore}% risk)`, 'warning')
      }
      return newOrder
    },
    [showToast],
  )

  const addBulkOrders = useCallback(
    (items: { input: OrderInput; prediction: Prediction }[]): Order[] => {
      const newOrders: Order[] = items.map((item, idx) => ({
        ...item.input,
        id: `ORD-${Date.now().toString().slice(-8)}-${idx}-${Math.floor(Math.random() * 900 + 100)}`,
        createdAt: new Date().toISOString(),
        prediction: item.prediction,
      }))
      setOrders((prev) => {
        const next = [...newOrders, ...prev]
        storage.setOrders(next)
        return next
      })
      return newOrders
    },
    [],
  )

  const reseed = useCallback(() => {
    const seeded = generateSeedOrders(Math.floor(Math.random() * 70) + 180)
    persistOrders(seeded)
    showToast('Demo data reseeded successfully', 'success')
  }, [persistOrders, showToast])

  const clearAllOrders = useCallback(() => {
    persistOrders([])
    showToast('All orders cleared', 'info')
  }, [persistOrders, showToast])

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => {
      const next = prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      storage.setNotifications(next)
      return next
    })
  }, [])

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => {
      const next = prev.map((n) => ({ ...n, read: true }))
      storage.setNotifications(next)
      return next
    })
  }, [])

  const clearAllNotifications = useCallback(() => {
    setNotifications([])
    storage.setNotifications([])
  }, [])

  const todaysOrders = useMemo(() => getTodaysOrders(orders), [orders])
  const riskCounts = useMemo(() => getRiskCounts(orders), [orders])
  const predictedRtoPct = useMemo(() => getPredictedRtoPct(orders), [orders])
  const estimatedFinancialLoss = useMemo(() => getEstimatedFinancialLoss(orders), [orders])
  const moneySavedThroughAI = useMemo(() => getMoneySavedThroughAI(orders), [orders])
  const dailyRtoTrend = useMemo(() => getDailyRtoTrend(orders, 14), [orders])
  const cityWiseRisk = useMemo(() => getCityWiseRisk(orders), [orders])
  const categoryWiseRisk = useMemo(() => getCategoryWiseRisk(orders), [orders])
  const codVsPrepaid = useMemo(() => getCodVsPrepaid(orders), [orders])
  const topRiskReasons = useMemo(() => getTopRiskReasons(orders), [orders])
  const topRiskyPincodes = useMemo(() => getTopRiskyPincodes(orders), [orders])
  const deliveryPartnerComparison = useMemo(() => getDeliveryPartnerComparison(orders), [orders])
  const weatherImpact = useMemo(() => getWeatherImpact(orders), [orders])
  const seasonalImpact = useMemo(() => getSeasonalImpact(orders), [orders])
  const repeatReturnCustomers = useMemo(() => getRepeatReturnCustomers(orders), [orders])
  const heatmapData = useMemo(() => getHeatmapData(orders), [orders])
  const highValueRiskyOrders = useMemo(() => getHighValueRiskyOrders(orders), [orders])
  const executiveSummary = useMemo(() => generateExecutiveSummary(orders, summaryVariant), [orders, summaryVariant])
  const regenerateExecutiveSummary = useCallback(() => setSummaryVariant((v) => v + 1), [])

  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications])

  const value: DataContextValue = {
    orders,
    loading,
    addOrder,
    addBulkOrders,
    reseed,
    clearAllOrders,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    clearAllNotifications,
    todaysOrders,
    riskCounts,
    predictedRtoPct,
    estimatedFinancialLoss,
    moneySavedThroughAI,
    dailyRtoTrend,
    cityWiseRisk,
    categoryWiseRisk,
    codVsPrepaid,
    topRiskReasons,
    topRiskyPincodes,
    deliveryPartnerComparison,
    weatherImpact,
    seasonalImpact,
    repeatReturnCustomers,
    heatmapData,
    highValueRiskyOrders,
    executiveSummary,
    regenerateExecutiveSummary,
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData must be used within DataProvider')
  return ctx
}
