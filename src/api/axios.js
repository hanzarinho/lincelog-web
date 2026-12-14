import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
})

// ── Request interceptor: injeta o access token ────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  },
  (error) => Promise.reject(error)
)

// ── Fila para renovação de token ──────────────────────────────────────────────
let isRefreshing = false
let failedQueue  = []

const processQueue = (error, token = null) => {
  failedQueue.forEach((p) => error ? p.reject(error) : p.resolve(token))
  failedQueue = []
}

// ── Acorda o servidor Render e retenta a requisição ───────────────────────────
let isWakingUp    = false
let wakeUpQueue   = []

async function wakeAndRetry(originalRequest) {
  if (isWakingUp) {
    // Aguarda na fila enquanto outro request já está acordando o servidor
    return new Promise((resolve, reject) => {
      wakeUpQueue.push({ resolve, reject })
    }).then(() => api(originalRequest))
  }

  isWakingUp = true
  try {
    // Espera o servidor acordar (até 35s)
    await fetch(`${BASE_URL}/api/health`, { signal: AbortSignal.timeout(35000) })
  } catch (_) { /* ignora — tenta a requisição mesmo assim */ }

  isWakingUp = false
  wakeUpQueue.forEach((p) => p.resolve())
  wakeUpQueue = []

  // Pequena pausa para o servidor estar completamente pronto
  await new Promise((r) => setTimeout(r, 500))
  return api(originalRequest)
}

// ── Response interceptor ──────────────────────────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    const status          = error.response?.status

    // ── Cold start do Render: 500 na primeira requisição após inatividade ─────
    // Detecta pela ausência de corpo de erro estruturado (cold start retorna HTML)
    const isColdStart = status === 500 &&
      !originalRequest._wakeRetry &&
      !error.response?.data?.error &&          // sem mensagem de erro estruturada
      !originalRequest.url.includes('/auth/')

    if (isColdStart) {
      originalRequest._wakeRetry = true
      return wakeAndRetry(originalRequest)
    }

    // ── 502/503/504: gateway indisponível → retry simples ─────────────────────
    if ((status === 502 || status === 503 || status === 504) && !originalRequest._retryCount) {
      originalRequest._retryCount = 1
      await new Promise((r) => setTimeout(r, 2000))
      return api(originalRequest)
    }

    // ── 401: tenta renovar o token ────────────────────────────────────────────
    if (status === 401 && !originalRequest._retry && !originalRequest.url.includes('/auth/refresh')) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`
            return api(originalRequest)
          })
          .catch((err) => Promise.reject(err))
      }

      originalRequest._retry = true
      isRefreshing = true

      const refreshToken = localStorage.getItem('refresh_token')
      if (!refreshToken) {
        isRefreshing = false
        _logout()
        return Promise.reject(error)
      }

      try {
        const { data } = await axios.post(`${BASE_URL}/api/auth/refresh`, null, {
          headers: { Authorization: `Bearer ${refreshToken}` },
        })
        const newToken = data.data.access_token
        localStorage.setItem('access_token', newToken)
        processQueue(null, newToken)
        originalRequest.headers.Authorization = `Bearer ${newToken}`
        return api(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError, null)
        _logout()
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

function _logout() {
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
  window.location.href = '/login'
}

export default api
