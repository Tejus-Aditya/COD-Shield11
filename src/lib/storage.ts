import type { AppNotification, AppSettings, AppUser, Order, UserPreferences } from '../types'

export const STORAGE_KEYS = {
  orders: 'cod_shield_orders',
  auth: 'cod_shield_auth',
  theme: 'cod_shield_theme',
  notifications: 'cod_shield_notifications',
  preferences: 'cod_shield_preferences',
  settings: 'cod_shield_settings',
} as const

export interface AuthState {
  isAuthenticated: boolean
  rememberMe: boolean
  user: AppUser | null
}

function safeGet<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function safeSet<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // ignore quota errors in demo app
  }
}

export const storage = {
  getOrders(): Order[] {
    return safeGet<Order[]>(STORAGE_KEYS.orders, [])
  },
  setOrders(orders: Order[]): void {
    safeSet(STORAGE_KEYS.orders, orders)
  },
  getAuth(): AuthState {
    return safeGet<AuthState>(STORAGE_KEYS.auth, {
      isAuthenticated: false,
      rememberMe: false,
      user: null,
    })
  },
  setAuth(auth: AuthState): void {
    safeSet(STORAGE_KEYS.auth, auth)
  },
  clearAuth(): void {
    localStorage.removeItem(STORAGE_KEYS.auth)
  },
  getTheme(): 'light' | 'dark' {
    return safeGet<'light' | 'dark'>(STORAGE_KEYS.theme, 'light')
  },
  setTheme(theme: 'light' | 'dark'): void {
    safeSet(STORAGE_KEYS.theme, theme)
  },
  getNotifications(): AppNotification[] {
    return safeGet<AppNotification[]>(STORAGE_KEYS.notifications, [])
  },
  setNotifications(notifications: AppNotification[]): void {
    safeSet(STORAGE_KEYS.notifications, notifications)
  },
  getPreferences(): UserPreferences {
    return safeGet<UserPreferences>(STORAGE_KEYS.preferences, {
      defaultDashboardView: 'summary',
      emailDigestFrequency: 'weekly',
      notifyHighRisk: true,
      notifyRtoSpike: true,
      notifyWeather: true,
      notifyAiTips: true,
    })
  },
  setPreferences(prefs: UserPreferences): void {
    safeSet(STORAGE_KEYS.preferences, prefs)
  },
  getSettings(): AppSettings {
    return safeGet<AppSettings>(STORAGE_KEYS.settings, {
      density: 'comfortable',
      currency: 'INR',
      lowThreshold: 35,
      mediumThreshold: 65,
    })
  },
  setSettings(settings: AppSettings): void {
    safeSet(STORAGE_KEYS.settings, settings)
  },
}
