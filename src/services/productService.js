import { VITE_USE_MOCKS } from '../config/env.js'
import { apiClient } from './apiClient.js'
import { productsMock } from '../mocks/products.mock.js'
import { categoriesMock } from '../mocks/categories.mock.js'
import { swatchesMock } from '../mocks/swatches.mock.js'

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
