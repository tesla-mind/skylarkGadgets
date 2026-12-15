import { create } from 'zustand'
import { productService } from '../services/productService.js'

export const useCatalogStore = create((set, get) => ({
  products: [],
  categories: [],
  swatches: [],
  loading: false,
  error: null,
  activeCategory: 'all',
  searchQuery: '',
  cardColors: {},
  loadCatalog: async () => {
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
  setCategory: (activeCategory) => set({ activeCategory }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setCardColor: (productId, colorId) => set((state) => ({
    cardColors: { ...state.cardColors, [productId]: colorId },
  })),
  resetFilters: () => set({ activeCategory: 'all', searchQuery: '' }),
  filteredProducts: () => {
    const state = get()
    const query = state.searchQuery.trim().toLowerCase()
    return state.products.filter((product) =>
      (state.activeCategory === 'all' || product.categoryId === state.activeCategory)
      && product.name.toLowerCase().includes(query),
    )
  },
}))
