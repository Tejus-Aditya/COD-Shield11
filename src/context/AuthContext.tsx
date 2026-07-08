import React, { createContext, useContext, useMemo, useState } from 'react'
import type { AppUser } from '../types'
import { storage } from '../lib/storage'
import { initialsFromName } from '../lib/format'

interface AuthContextValue {
  isAuthenticated: boolean
  user: AppUser | null
  login: (email: string, password: string, remember: boolean) => Promise<void>
  loginWithGoogle: () => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const initial = storage.getAuth()
  const [isAuthenticated, setIsAuthenticated] = useState(initial.isAuthenticated)
  const [user, setUser] = useState<AppUser | null>(initial.user)

  const login = async (email: string, _password: string, remember: boolean) => {
    await new Promise((resolve) => setTimeout(resolve, 500))
    const name = email
      .split('@')[0]
      .replace(/[._]/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase())
    const newUser: AppUser = {
      name: name || 'Ops User',
      email,
      initials: initialsFromName(name || 'Ops User'),
      role: 'Ops Manager',
      avatarColor: '#5E17EB',
    }
    setUser(newUser)
    setIsAuthenticated(true)
    storage.setAuth({ isAuthenticated: true, rememberMe: remember, user: newUser })
  }

  const loginWithGoogle = async () => {
    await new Promise((resolve) => setTimeout(resolve, 500))
    const demoUser: AppUser = {
      name: 'Demo Ops Manager',
      email: 'demo.ops@codshield.ai',
      initials: 'DO',
      role: 'Ops Manager',
      avatarColor: '#5E17EB',
    }
    setUser(demoUser)
    setIsAuthenticated(true)
    storage.setAuth({ isAuthenticated: true, rememberMe: true, user: demoUser })
  }

  const logout = () => {
    setIsAuthenticated(false)
    setUser(null)
    storage.clearAuth()
  }

  const value = useMemo(
    () => ({ isAuthenticated, user, login, loginWithGoogle, logout }),
    [isAuthenticated, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
