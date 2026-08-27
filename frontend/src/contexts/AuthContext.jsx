// This file is generated with cursor.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { api } from '../utils/api'

const AuthContext = createContext(null)

async function detectRoleAndUser() {
  const [regularResult, businessResult, adminResult] = await Promise.allSettled([
    api.get('/users/me'),
    api.get('/businesses/me'),
    api.get('/admin/me')
  ])
  if (regularResult.status === 'fulfilled') {
    return { role: 'regular', user: regularResult.value }
  }
  if (businessResult.status === 'fulfilled') {
    return { role: 'business', user: businessResult.value }
  }
  if (adminResult.status === 'fulfilled') {
    return { role: 'admin', user: adminResult.value }
  }
  return { role: null, user: null }
}

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(() => api.getToken())
  const [user, setUser] = useState(null)
  const [role, setRole] = useState(null)
  const [authLoading, setAuthLoading] = useState(!!api.getToken())

  useEffect(() => {
    const existing = api.getToken()
    if (!existing || !api.getUserFromToken()) {
      api.setToken(null)
      setTokenState(null)
      setAuthLoading(false)
      return
    }
    detectRoleAndUser()
      .then(({ role: r, user: u }) => {
        setRole(r)
        setUser(u)
      })
      .catch(() => {
        api.setToken(null)
        setTokenState(null)
      })
      .finally(() => setAuthLoading(false))
  }, [])

  const login = useCallback(async (email, password) => {
    const res = await api.post('/auth/tokens', { email, password })
    api.setToken(res.token)
    setTokenState(res.token)
    const { role: r, user: u } = await detectRoleAndUser()
    setRole(r)
    setUser(u)
    return r
  }, [])

  const logout = useCallback(() => {
    api.setToken(null)
    setTokenState(null)
    setUser(null)
    setRole(null)
  }, [])

  const requestPasswordReset = useCallback(async (email) => {
    const body =
      typeof email === 'string' ? { email: email.trim() } : email ?? {}
    return api.post('/auth/resets', body)
  }, [])

  const resetPassword = useCallback(async (resetToken, emailOrBody, password) => {
    const body =
      typeof emailOrBody === 'object' && emailOrBody !== null
        ? emailOrBody
        : { email: emailOrBody, ...(password ? { password } : {}) }
    return api.post(
      `/auth/resets/${encodeURIComponent(resetToken)}`,
      body
    )
  }, [])

  const fetchBusinesses = useCallback(
    async ({ page = 1, limit = 10, signal } = {}) => {
      const response = await fetch(
        `${api.API_BASE}/businesses?page=${encodeURIComponent(page)}&limit=${encodeURIComponent(limit)}`,
        { signal }
      )
      if (!response.ok)
        throw new Error(`Failed to load businesses (${response.status})`)
      const data = await response.json()
      const rawCount = data.count
      const parsed =
        typeof rawCount === 'number'
          ? rawCount
          : typeof rawCount === 'string'
            ? Number.parseInt(rawCount, 10)
            : NaN
      return {
        results: Array.isArray(data.results) ? data.results : [],
        count: Number.isFinite(parsed) ? parsed : 0,
      }
    },
    []
  )

  const registerRegularUser = useCallback(
    async (body) => api.post('/users', body),
    []
  )

  const registerBusiness = useCallback(
    async (body) => api.post('/businesses', body),
    []
  )

  const activateAccountActivation = useCallback(
    (resetToken) => api.post(`/auth/activates/${encodeURIComponent(resetToken)}`),
    []
  )

  const value = useMemo(
    () => ({
      apiBase: api.API_BASE,
      token,
      user,
      role,
      authLoading,
      isAuthenticated: !!token && !!role,
      login,
      logout,
      requestPasswordReset,
      resetPassword,
      fetchBusinesses,
      registerRegularUser,
      registerBusiness,
      activateAccountActivation,
    }),
    [
      token,
      user,
      role,
      authLoading,
      login,
      logout,
      requestPasswordReset,
      resetPassword,
      fetchBusinesses,
      registerRegularUser,
      registerBusiness,
      activateAccountActivation,
    ]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}
