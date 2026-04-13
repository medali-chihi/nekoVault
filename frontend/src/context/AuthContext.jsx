import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import client from '../api/client'

const AuthContext = createContext(null)

const STORAGE_KEY = 'ecommerce_auth'

function loadStored() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { token: null, user: null }
    return JSON.parse(raw)
  } catch {
    return { token: null, user: null }
  }
}

export function AuthProvider({ children }) {
  const [{ token, user }, setState] = useState(loadStored)

  useEffect(() => {
    if (token && user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user }))
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  }, [token, user])

  const login = useCallback(async (email, password) => {
    const { data } = await client.post('/api/auth/login', { email, password })
    setState({ token: data.token, user: {
      userId: data.userId,
      name: data.name,
      email: data.email,
      role: data.role,
    }})
    return data
  }, [])

  const register = useCallback(async (name, email, password) => {
    const { data } = await client.post('/api/auth/register', { name, email, password })
    setState({ token: data.token, user: {
      userId: data.userId,
      name: data.name,
      email: data.email,
      role: data.role,
    }})
    return data
  }, [])

  const logout = useCallback(() => {
    setState({ token: null, user: null })
  }, [])

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      isAdmin: user?.role === 'ADMIN' || user?.role === 'SUPERADMIN',
      isSuperAdmin: user?.role === 'SUPERADMIN',
      login,
      register,
      logout,
    }),
    [token, user, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
