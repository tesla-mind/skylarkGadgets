import { VITE_USE_MOCKS } from '../config/env.js'
import { apiClient } from './apiClient.js'
import { productsMock } from '../data/mocks/products.mock.js'
import { categoriesMock } from '../data/mocks/categories.mock.js'
import { swatchesMock } from '../data/mocks/swatches.mock.js'
import { filterProducts } from '../utils/filterProducts.js'

const delay = (value) => new Promise((resolve) => setTimeout(() => resolve(value), 350))

export const productService = {
  async getProducts() {
    // TODO: replace with real API call
    if (VITE_USE_MOCKS) return delay(productsMock)
    return apiClient('/products')
  },
  async getProductById(id) {
    // TODO: replace with real API call
    if (VITE_USE_MOCKS) return delay(productsMock.find((product) => product.id === id) || null)
    return apiClient(`/products/${encodeURIComponent(id)}`)
  },
  async searchProducts({ query = '', categoryId = 'all' } = {}) {
    if (VITE_USE_MOCKS) {
      await new Promise((resolve) => setTimeout(resolve, 150))
      const items = filterProducts(productsMock, { query, categoryId })
      return { items, total: items.length }
    }
    // TODO: replace with real API call (expected: GET /products?search=&category=)
    return apiClient.get('/products', { search: query, category: categoryId })
  },
  async getCategories() {
    // TODO: replace with real API call
    if (VITE_USE_MOCKS) return delay(categoriesMock)
    return apiClient('/categories')
  },
  async getSwatches() {
    // TODO: replace with real API call
    if (VITE_USE_MOCKS) return delay(swatchesMock)
    return apiClient('/swatches')
  },
}
