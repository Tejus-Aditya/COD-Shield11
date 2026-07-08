export type PaymentType = 'COD' | 'Prepaid'
export type DeliveryZone = 'Urban' | 'Semi-Urban' | 'Rural'
export type RiskCategory = 'Low' | 'Medium' | 'High'

export interface TopFactor {
  factor: string
  weight: number
  direction: 'increases' | 'decreases'
}

export interface SuggestedAction {
  action: string
  impact: 'High' | 'Medium' | 'Low'
  difficulty: 'Easy' | 'Medium' | 'Hard'
  expectedSavings: number
}

export interface Prediction {
  riskScore: number
  riskCategory: RiskCategory
  confidence: number
  rtoProbability: number
  deliverySuccessProbability: number
  reasons: string[]
  topFactors: TopFactor[]
  suggestedActions: SuggestedAction[]
  aiExplanation: string
}

export interface OrderInput {
  customerName: string
  phone: string
  pincode: string
  city: string
  state: string
  orderValue: number
  paymentType: PaymentType
  category: string
  productPrice: number
  orderHistoryCount: number
  previousReturns: number
  cancelledOrders: number
  deliveryAttempts: number
  distanceKm: number
  zone: DeliveryZone
  partnerRating: number
  festivalSeason: boolean
  rainyWeather: boolean
  fragile: boolean
  express: boolean
}

export interface Order extends OrderInput {
  id: string
  createdAt: string
  prediction: Prediction
}

export interface AppUser {
  name: string
  email: string
  initials: string
  role: string
  avatarColor: string
}

export type NotificationType = 'high_risk' | 'rto_spike' | 'weather' | 'ai_recommendation' | 'system'

export interface AppNotification {
  id: string
  type: NotificationType
  title: string
  message: string
  createdAt: string
  read: boolean
  linkOrderId?: string
}

export interface UserPreferences {
  defaultDashboardView: 'summary' | 'detailed'
  emailDigestFrequency: 'daily' | 'weekly' | 'never'
  notifyHighRisk: boolean
  notifyRtoSpike: boolean
  notifyWeather: boolean
  notifyAiTips: boolean
}

export interface AppSettings {
  density: 'comfortable' | 'compact'
  currency: 'INR' | 'USD'
  lowThreshold: number
  mediumThreshold: number
}
