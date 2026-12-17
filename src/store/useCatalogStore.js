import { create } from 'zustand'
import { productService } from '../services/productService.js'
import { SEARCH_MODE } from '../config/env.js'
import { filterProducts } from '../utils/filterProducts.js'

let latestSearchRequest = 0

export const selectFilteredProducts = (state) => (
  SEARCH_MODE === 'client'
    ? filterProducts(state.products, {
      query: state.searchQuery.trim().toLowerCase(),
      categoryId: state.activeCategory,
    })
    : state.products
)

export const useCatalogStore = create((set, get) => ({
  products: [],
  categories: [],
  swatches: [],
  loading: false,
  error: null,
  activeCategory: 'all',
  searchQuery: '',
  cardColors: {},
  loadProducts: async () => {
    set({ loading: true, error: null })
    try {
      const [products, categories, swatches] = await Promise.all([
        productService.getProducts(),
        productService.getCategories(),
        productService.getSwatches(),
      ])
      const cardColors = Object.fromEntries(
        products.map((product, index) => [product.id, swatches[index % swatches.length]?.id]),
      )
      set({ products, categories, swatches, cardColors, loading: false })
    } catch (error) {
      set({ loading: false, error: error.message || 'Unable to load gadgets.' })
    }
  },
  setActiveCategory: (activeCategory) => set({ activeCategory }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setCardColor: (productId, colorId) => set((state) => ({
    cardColors: { ...state.cardColors, [productId]: colorId },
  })),
  resetFilters: () => set({ activeCategory: 'all', searchQuery: '' }),
  runServerSearch: async ({ query = get().searchQuery, categoryId = get().activeCategory } = {}) => {
    if (SEARCH_MODE !== 'server') return
    const requestId = ++latestSearchRequest
    set({ loading: true, error: null })
    try {
      const result = await productService.searchProducts({ query: query.trim().toLowerCase(), categoryId })
      if (requestId === latestSearchRequest) set({ products: result.items, loading: false })
    } catch (error) {
      if (requestId === latestSearchRequest) {
        set({ loading: false, error: error.message || 'Unable to search gadgets.' })
      }
    }
  },
}))
