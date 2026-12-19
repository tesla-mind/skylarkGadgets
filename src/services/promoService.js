import { VITE_USE_MOCKS } from '../config/env.js'
import { apiClient } from './apiClient.js'
import { promosMock } from '../data/mocks/promos.mock.js'

export const promoService = {
  async validatePromo(code) {
    // TODO: replace with real API call
    if (VITE_USE_MOCKS) {
      await new Promise((resolve) => setTimeout(resolve, 300))
      const normalized = code.trim().toUpperCase()
      const percent = promosMock[normalized]
      return percent ? { valid: true, percent, message: `✓ ${normalized} applied! ${percent}% instant discount unlocked.` }
        : { valid: false, percent: 0, message: 'Try code SKYLARK10 for 10% off your order.' }
    }
    return apiClient(`/promos/validate?code=${encodeURIComponent(code)}`)
  },
}
