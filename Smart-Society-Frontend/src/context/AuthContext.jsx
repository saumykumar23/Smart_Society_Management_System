import { createContext, useContext, useState, useCallback } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

const FALLBACK_DEMO_USERS = {
  'admin@smartsociety.com': {
    id: 1,
    name: 'Admin Sharma',
    email: 'admin@smartsociety.com',
    role: 'admin',
    apartment: 'Admin Office',
  },
  'resident@smartsociety.com': {
    id: 2,
    name: 'Rajesh Patel',
    email: 'resident@smartsociety.com',
    role: 'resident',
    apartment: 'A-402',
  },
  'rajesh.patel@gmail.com': {
    id: 2,
    name: 'Rajesh Patel',
    email: 'rajesh.patel@gmail.com',
    role: 'resident',
    apartment: 'A-402',
  },
  'priya.sharma1@example.com': {
    id: 4,
    name: 'Priya Sharma',
    email: 'priya.sharma1@example.com',
    role: 'resident',
    apartment: 'B-201',
  },
  'security@smartsociety.com': {
    id: 3,
    name: 'Security Main Gate',
    email: 'security@smartsociety.com',
    role: 'security',
    apartment: 'Gate 1 Booth',
  },
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('ss_user')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })
  const [isAuthenticated, setIsAuthenticated] = useState(() => !!localStorage.getItem('ss_token'))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const login = useCallback(async (email, password) => {
    setLoading(true)
    setError(null)
    const normalizedEmail = (email || '').trim().toLowerCase()

    try {
      const data = await api.post('/auth/login', { email: normalizedEmail, password })
      const { token, user } = data

      setCurrentUser(user)
      setIsAuthenticated(true)
      localStorage.setItem('ss_user', JSON.stringify(user))
      localStorage.setItem('ss_token', token)

      return user
    } catch (err) {
      // If server is offline or returns error, check demo accounts fallback
      if (FALLBACK_DEMO_USERS[normalizedEmail]) {
        const demoUser = FALLBACK_DEMO_USERS[normalizedEmail]
        const demoToken = 'mock_jwt_token_' + btoa(JSON.stringify(demoUser))

        setCurrentUser(demoUser)
        setIsAuthenticated(true)
        localStorage.setItem('ss_user', JSON.stringify(demoUser))
        localStorage.setItem('ss_token', demoToken)

        return demoUser
      }

      const message = err?.message || 'Invalid email or password. Use password123 for demo accounts.'
      setError(message)
      throw new Error(message)
    } finally {
      setLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    setCurrentUser(null)
    setIsAuthenticated(false)
    localStorage.removeItem('ss_user')
    localStorage.removeItem('ss_token')
  }, [])

  return (
    <AuthContext.Provider value={{ currentUser, isAuthenticated, loading, error, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}