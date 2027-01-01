import axios from "axios"
import { API_BASE_URL } from "../config/env.js"

export { API_BASE_URL }

export const ADMIN_TOKEN_KEY = "skylarks_admin_token"
export const ADMIN_EXPIRY_KEY = "skylarks_admin_token_expires_at"
export const ADMIN_SESSION_NOTICE_KEY = "skylarks_admin_session_notice"
export const ADMIN_SESSION_EXPIRED_MESSAGE = "Your admin session expired. Please sign in again."

function isLoginRequest(config) {
  return String(config?.url || "").includes("/auth/login")
}

function redirectToAdminLogin() {
  try {
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.setItem(ADMIN_SESSION_NOTICE_KEY, ADMIN_SESSION_EXPIRED_MESSAGE)
    }
  } catch {
    // Continue redirecting if browser storage is unavailable.
  }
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

function redactDebugValue(value) {
  if (Array.isArray(value)) return value.map(redactDebugValue)
  if (typeof value === "string") {
    return /^\s*Bearer\s+/i.test(value)
      || /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(value)
      ? "[redacted]"
      : value
  }
  if (!value || typeof value !== "object") return value
  return Object.fromEntries(Object.entries(value).map(([key, entry]) => [
    key,
    /token|authorization|secret|signature|api.?key|password|credential/i.test(key)
      ? "[redacted]"
      : redactDebugValue(entry),
  ]))
}

function getDebugUrl(config) {
  try {
    const url = new URL(config.url || "", config.baseURL || API_BASE_URL)
    url.username = ""
    url.password = ""
    for (const key of url.searchParams.keys()) {
      if (/token|authorization|auth|secret|signature|api.?key|password|credential/i.test(key)) {
        url.searchParams.set(key, "[redacted]")
      }
    }
    return url.toString()
  } catch {
    return String(config.url || "").replace(/([?&][^=&#]+)=([^&#]*)/g, (match, key) =>
      /token|authorization|auth|secret|signature|api.?key|password|credential/i.test(key)
        ? `${key}=[redacted]`
        : match)
  }
}

function logGetResponse(response, config = response?.config) {
  if (String(config?.method || "").toLowerCase() !== "get") return
  console.log("[GET response]", {
    url: getDebugUrl(config),
    status: response?.status ?? null,
    payload: redactDebugValue(response?.data ?? null),
  })
}

apiClient.interceptors.request.use((config) => {
  if (typeof FormData !== "undefined" && config.data instanceof FormData) {
    config.headers = config.headers || {}
    if (typeof config.headers.setContentType === "function") {
      config.headers.setContentType(false)
    } else {
      delete config.headers["Content-Type"]
      delete config.headers["content-type"]
      config.headers["Content-Type"] = false
    }
  }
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
  (response) => {
    logGetResponse(response)
    return response
  },
  (error) => {
    logGetResponse(error.response, error.config)
    if (error.response?.status === 401 && !isLoginRequest(error.config)) {
      const hadToken = clearAdminSession()
      if (hadToken) redirectToAdminLogin()
    }
    return Promise.reject(error)
  },
)
