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
  loading: false,
  error: null,
  activeCategory: 'all',
  searchQuery: '',
  loadProducts: async () => {
    set({ loading: true, error: null })
    try {
      const [products, categories] = await Promise.all([
        productService.getProducts(),
        productService.getCategories(),
      ])
      set({ products, categories, loading: false })
    } catch (error) {
      set({
        products: [],
        categories: [],
        loading: false,
        error: error.message || 'Unable to load catalog data.',
      })
    }
  },
  setActiveCategory: (activeCategory) => set({ activeCategory }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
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
        set({
          products: [],
          loading: false,
          error: error.message || 'Unable to search catalog data.',
        })
      }
    }
  },
}))
