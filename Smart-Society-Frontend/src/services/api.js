import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1'

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor — attach auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('ss_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor — handle errors globally
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status
    const isLoginRequest = error.config?.url?.includes('/auth/login')

    if (status === 401) {
      // Only force-redirect to login if this was an EXPIRED SESSION
      // (i.e. some other protected API call failed) — NOT when the
      // 401 came from the login attempt itself (wrong password).
      if (!isLoginRequest) {
        localStorage.removeItem('ss_token')
        window.location.href = '/login'
      }
    }
    if (status === 403) {
      console.error('Forbidden: Insufficient permissions')
    }
    if (status === 500) {
      console.error('Server error')
    }
    return Promise.reject(error.response?.data || error)
  }
)

export default api