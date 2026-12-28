export const API_BASE_URL = import.meta.env.VITE_API_URL
  || "https://skylarkbackend-test.onrender.com/api"
export const VITE_USE_MOCKS = false
export const SEARCH_MODE = import.meta.env.VITE_SEARCH_MODE === 'server' ? 'server' : 'client'
