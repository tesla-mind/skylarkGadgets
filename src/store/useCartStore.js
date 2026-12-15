import { create } from 'zustand'
import { cartKey, calculateTotals } from '../utils/cart.js'
import { promoService } from '../services/promoService.js'

export const useCartStore = create((set, get) => ({
  items: {},
  promo: { valid: false, percent: 0, message: '', code: '' },
  drawerOpen: false,
  addItem: (productId, colorId, specId) => set((state) => {
    const key = cartKey(productId, colorId, specId)
    const existing = state.items[key]
    return { items: { ...state.items, [key]: { productId, colorId, specId, qty: (existing?.qty || 0) + 1 } } }
  }),
  changeQty: (key, delta) => set((state) => {
    const item = state.items[key]
    if (!item) return {}
    const qty = item.qty + delta
    const items = { ...state.items }
    if (qty < 1) delete items[key]
    else items[key] = { ...item, qty }
    return { items }
  }),
  applyPromo: async (code) => {
    const result = await promoService.validatePromo(code)
    set({ promo: { ...result, code: code.trim().toUpperCase() } })
    return result
  },
  clearCart: () => set({ items: {}, promo: { valid: false, percent: 0, message: '', code: '' } }),
  openDrawer: () => set({ drawerOpen: true }),
  closeDrawer: () => set({ drawerOpen: false }),
  getTotals: (products, swatches) => calculateTotals(get().items, products, swatches, get().promo.percent),
  getItemCount: () => Object.values(get().items).reduce((sum, item) => sum + item.qty, 0),
}))
