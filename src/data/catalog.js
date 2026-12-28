import { normalizeCategory } from "../utils/storefront/categories.js"

export { normalizeCategory } from "../utils/storefront/categories.js"

export const WHATSAPP_NUMBER = "2349030084125"
export const FREE_DELIVERY_THRESHOLD = 250000
export const STORE_LOCATION = "Lagos, Nigeria"
export const CATEGORIES = []
export const categories = CATEGORIES
export const PRODUCTS = []
export const products = PRODUCTS

export function formatNaira(amount) {
  if (amount === null || amount === undefined || !Number.isFinite(Number(amount))) {
    return "Ask price on WhatsApp"
  }
  return `₦${Number(amount).toLocaleString("en-NG")}`
}

export function getCategory(value) {
  const slug = normalizeCategory(value)
  return CATEGORIES.find((category) => category.slug === slug)
}

export function getProduct(slug) {
  return PRODUCTS.find((product) => product.slug === slug)
}

export function getCategoryProductCount(value) {
  const slug = normalizeCategory(value)
  return PRODUCTS.filter((product) => normalizeCategory(product.category) === slug).length
}

export function getProductSearchText(product) {
  const specs = (product.specs || []).map((spec) => typeof spec === "string" ? spec : spec.label || "").join(" ")
  return `${product.name || ""} ${product.brand || ""} ${getCategory(product.category)?.title || ""} ${specs}`.toLowerCase()
}
