import type { Order } from '../types'

export function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

export function getTodaysOrders(orders: Order[]): Order[] {
  const now = new Date()
  return orders.filter((o) => isSameDay(new Date(o.createdAt), now))
}

export function getRiskCounts(orders: Order[]) {
  const counts = { High: 0, Medium: 0, Low: 0 }
  orders.forEach((o) => {
    counts[o.prediction.riskCategory]++
  })
  return counts
}

export function getPredictedRtoPct(orders: Order[]): number {
  if (orders.length === 0) return 0
  const sum = orders.reduce((s, o) => s + o.prediction.rtoProbability, 0)
  return Math.round((sum / orders.length) * 10) / 10
}

export function getEstimatedFinancialLoss(orders: Order[]): number {
  return Math.round(
    orders
      .filter((o) => o.paymentType === 'COD')
      .reduce((s, o) => s + (o.orderValue * o.prediction.rtoProbability) / 100, 0),
  )
}

export function getMoneySavedThroughAI(orders: Order[]): number {
  return Math.round(
    orders.reduce((s, o) => {
      if (o.prediction.riskCategory === 'Low') return s
      const best = o.prediction.suggestedActions[0]
      return s + (best?.expectedSavings ?? 0)
    }, 0),
  )
}

export function getDailyRtoTrend(orders: Order[], days = 14) {
  const buckets: { date: string; label: string; rtoPct: number; orders: number; avgRisk: number }[] = []
  const now = new Date()
  for (let i = days - 1; i >= 0; i--) {
    const day = new Date(now)
    day.setDate(now.getDate() - i)
    const dayOrders = orders.filter((o) => isSameDay(new Date(o.createdAt), day))
    const rtoPct = dayOrders.length
      ? Math.round((dayOrders.reduce((s, o) => s + o.prediction.rtoProbability, 0) / dayOrders.length) * 10) / 10
      : 0
    const avgRisk = dayOrders.length
      ? Math.round((dayOrders.reduce((s, o) => s + o.prediction.riskScore, 0) / dayOrders.length) * 10) / 10
      : 0
    buckets.push({
      date: day.toISOString(),
      label: day.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
      rtoPct,
      orders: dayOrders.length,
      avgRisk,
    })
  }
  return buckets
}

export function getCityWiseRisk(orders: Order[]) {
  const map = new Map<string, { total: number; count: number }>()
  orders.forEach((o) => {
    const entry = map.get(o.city) ?? { total: 0, count: 0 }
    entry.total += o.prediction.riskScore
    entry.count += 1
    map.set(o.city, entry)
  })
  return Array.from(map.entries())
    .map(([city, v]) => ({ city, avgRisk: Math.round((v.total / v.count) * 10) / 10, count: v.count }))
    .sort((a, b) => b.avgRisk - a.avgRisk)
}

export function getCategoryWiseRisk(orders: Order[]) {
  const map = new Map<string, { total: number; count: number }>()
  orders.forEach((o) => {
    const entry = map.get(o.category) ?? { total: 0, count: 0 }
    entry.total += o.prediction.riskScore
    entry.count += 1
    map.set(o.category, entry)
  })
  return Array.from(map.entries())
    .map(([category, v]) => ({ category, avgRisk: Math.round((v.total / v.count) * 10) / 10, count: v.count }))
    .sort((a, b) => b.avgRisk - a.avgRisk)
}

export function getCodVsPrepaid(orders: Order[]) {
  const cod = orders.filter((o) => o.paymentType === 'COD').length
  const prepaid = orders.length - cod
  return [
    { name: 'COD', value: cod },
    { name: 'Prepaid', value: prepaid },
  ]
}

export function getTopRiskReasons(orders: Order[], limit = 8) {
  const map = new Map<string, number>()
  orders.forEach((o) => {
    o.prediction.reasons.forEach((r) => {
      map.set(r, (map.get(r) ?? 0) + 1)
    })
  })
  return Array.from(map.entries())
    .map(([reason, count]) => ({ reason, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
}

export function getTopRiskyPincodes(orders: Order[], limit = 10) {
  const map = new Map<string, { total: number; count: number; city: string }>()
  orders.forEach((o) => {
    const entry = map.get(o.pincode) ?? { total: 0, count: 0, city: o.city }
    entry.total += o.prediction.riskScore
    entry.count += 1
    map.set(o.pincode, entry)
  })
  return Array.from(map.entries())
    .map(([pincode, v]) => ({ pincode, city: v.city, avgRisk: Math.round((v.total / v.count) * 10) / 10, count: v.count }))
    .sort((a, b) => b.avgRisk - a.avgRisk)
    .slice(0, limit)
}

export function getDeliveryPartnerComparison(orders: Order[]) {
  const buckets = [
    { label: '< 3.0', min: 0, max: 3 },
    { label: '3.0 - 3.9', min: 3, max: 4 },
    { label: '4.0 - 4.4', min: 4, max: 4.5 },
    { label: '4.5 - 5.0', min: 4.5, max: 5.01 },
  ]
  return buckets.map((b) => {
    const bucketOrders = orders.filter((o) => o.partnerRating >= b.min && o.partnerRating < b.max)
    const avgRisk = bucketOrders.length
      ? Math.round((bucketOrders.reduce((s, o) => s + o.prediction.riskScore, 0) / bucketOrders.length) * 10) / 10
      : 0
    return { label: b.label, avgRisk, count: bucketOrders.length }
  })
}

export function getWeatherImpact(orders: Order[]) {
  const rainy = orders.filter((o) => o.rainyWeather)
  const clear = orders.filter((o) => !o.rainyWeather)
  const avg = (arr: Order[]) => (arr.length ? Math.round((arr.reduce((s, o) => s + o.prediction.riskScore, 0) / arr.length) * 10) / 10 : 0)
  return [
    { label: 'Rainy', avgRisk: avg(rainy), count: rainy.length },
    { label: 'Clear', avgRisk: avg(clear), count: clear.length },
  ]
}

export function getSeasonalImpact(orders: Order[]) {
  const festival = orders.filter((o) => o.festivalSeason)
  const normal = orders.filter((o) => !o.festivalSeason)
  const avg = (arr: Order[]) => (arr.length ? Math.round((arr.reduce((s, o) => s + o.prediction.riskScore, 0) / arr.length) * 10) / 10 : 0)
  return [
    { label: 'Festival Season', avgRisk: avg(festival), count: festival.length },
    { label: 'Regular Days', avgRisk: avg(normal), count: normal.length },
  ]
}

export interface RepeatReturnCustomer {
  phone: string
  customerName: string
  orderCount: number
  totalReturns: number
  avgRisk: number
  city: string
}

export function getRepeatReturnCustomers(orders: Order[], minReturns = 1): RepeatReturnCustomer[] {
  const map = new Map<string, Order[]>()
  orders.forEach((o) => {
    const key = o.phone
    const arr = map.get(key) ?? []
    arr.push(o)
    map.set(key, arr)
  })
  const result: RepeatReturnCustomer[] = []
  map.forEach((custOrders, phone) => {
    const totalReturns = Math.max(...custOrders.map((o) => o.previousReturns), 0)
    if (totalReturns >= minReturns || custOrders.length > 2) {
      const avgRisk = Math.round((custOrders.reduce((s, o) => s + o.prediction.riskScore, 0) / custOrders.length) * 10) / 10
      result.push({
        phone,
        customerName: custOrders[0].customerName,
        orderCount: custOrders.length,
        totalReturns,
        avgRisk,
        city: custOrders[0].city,
      })
    }
  })
  return result.sort((a, b) => b.avgRisk - a.avgRisk)
}

export function getHeatmapData(orders: Order[]) {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const topCities = getCityWiseRisk(orders).slice(0, 8).map((c) => c.city)
  const grid: { city: string; day: string; avgRisk: number; count: number }[] = []
  topCities.forEach((city) => {
    days.forEach((day, dayIdx) => {
      const cellOrders = orders.filter((o) => o.city === city && new Date(o.createdAt).getDay() === dayIdx)
      const avgRisk = cellOrders.length
        ? Math.round(cellOrders.reduce((s, o) => s + o.prediction.riskScore, 0) / cellOrders.length)
        : 0
      grid.push({ city, day, avgRisk, count: cellOrders.length })
    })
  })
  return { cities: topCities, days, grid }
}

export function getHighValueRiskyOrders(orders: Order[], limit = 10) {
  return [...orders]
    .filter((o) => o.prediction.riskCategory !== 'Low')
    .sort((a, b) => b.orderValue * b.prediction.riskScore - a.orderValue * a.prediction.riskScore)
    .slice(0, limit)
}

export function generateExecutiveSummary(orders: Order[], variant = 0): string {
  if (orders.length === 0) {
    return 'No order data available yet. Run predictions or load demo data to generate an executive summary.'
  }
  const riskCounts = getRiskCounts(orders)
  const rtoPct = getPredictedRtoPct(orders)
  const loss = getEstimatedFinancialLoss(orders)
  const saved = getMoneySavedThroughAI(orders)
  const cityRisk = getCityWiseRisk(orders)
  const catRisk = getCategoryWiseRisk(orders)
  const topCity = cityRisk[0]
  const bestCity = cityRisk[cityRisk.length - 1]
  const topCategory = catRisk[0]
  const codShare = Math.round((orders.filter((o) => o.paymentType === 'COD').length / orders.length) * 100)

  const openers = [
    `Across ${orders.length} tracked orders, COD Shield AI estimates an overall RTO probability of ${rtoPct}%`,
    `Analyzing ${orders.length} orders in the system, the average predicted RTO risk currently stands at ${rtoPct}%`,
    `Based on ${orders.length} orders processed to date, the platform projects an RTO rate of ${rtoPct}%`,
  ]
  const opener = openers[variant % openers.length]

  return `${opener}, with ${riskCounts.High} orders flagged High risk and ${riskCounts.Medium} flagged Medium risk. COD orders make up ${codShare}% of volume, and ${topCity ? `${topCity.city} shows the highest average risk score (${topCity.avgRisk}%)` : 'no single city dominates risk'}, while ${bestCity ? `${bestCity.city} performs best (${bestCity.avgRisk}% avg risk)` : 'performance is fairly even across regions'}. ${topCategory ? `${topCategory.category} is the riskiest product category, averaging ${topCategory.avgRisk}% risk score.` : ''} Unmitigated RTO exposure is estimated at ₹${loss.toLocaleString('en-IN')}, while AI-recommended interventions could recover approximately ₹${saved.toLocaleString('en-IN')} if adopted consistently across flagged orders. Ops teams should prioritize address confirmation and prepaid conversion incentives for High risk orders in the coming week.`
}
