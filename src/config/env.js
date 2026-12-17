export const VITE_USE_MOCKS = (import.meta.env.VITE_USE_MOCKS ?? 'true') !== 'false'
export const SEARCH_MODE = import.meta.env.VITE_SEARCH_MODE === 'server' ? 'server' : 'client'
