import axios from "axios"
import { API_BASE_URL } from "../config/env.js"

export { API_BASE_URL }

export const ADMIN_TOKEN_KEY = "skylarks_admin_token"
export const ADMIN_EXPIRY_KEY = "skylarks_admin_token_expires_at"

function isLoginRequest(config) {
  return String(config?.url || "").includes("/auth/login")
}

function redirectToAdminLogin() {
  if (typeof window !== "undefined" && window.location.pathname !== "/admin/login") {
    window.location.assign("/admin/login")
  }
}

function clearAdminSession() {
  if (typeof sessionStorage === "undefined") return false
  const hadToken = Boolean(sessionStorage.getItem(ADMIN_TOKEN_KEY))
  sessionStorage.removeItem(ADMIN_TOKEN_KEY)
  sessionStorage.removeItem(ADMIN_EXPIRY_KEY)
  return hadToken
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
})

apiClient.interceptors.request.use((config) => {
  if (isLoginRequest(config) || typeof sessionStorage === "undefined") return config

  const token = sessionStorage.getItem(ADMIN_TOKEN_KEY)
  if (!token) return config

  const expiresAt = Number(sessionStorage.getItem(ADMIN_EXPIRY_KEY))
  if (!Number.isFinite(expiresAt) || Date.now() >= expiresAt) {
    clearAdminSession()
    redirectToAdminLogin()
    return Promise.reject(new Error("Session expired. Please sign in again."))
  }

  config.headers = config.headers || {}
  config.headers.Authorization = `Bearer ${token}`
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !isLoginRequest(error.config)) {
      const hadToken = clearAdminSession()
      if (hadToken) redirectToAdminLogin()
    }
    return Promise.reject(error)
  },
)
