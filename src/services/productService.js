import { apiClient } from "./apiClient.js"

function normalizeProduct(product) {
  const images = Array.isArray(product.images) ? product.images : []
  const imageGallery = images.map((image) => {
    if (typeof image === "string") return { imageUrl: image, imageFile: image }
    return {
      ...image,
      imageUrl: image.url || image.secureUrl || image.secure_url || image.imageUrl || "",
      imageFile: image.publicId || image.public_id || image.id || image.url || "",
    }
  }).filter((image) => image.imageUrl)
  const category = product.category && typeof product.category === "object"
    ? product.category
    : null
  return {
    ...product,
    id: product.id || product._id,
    category: category?.slug || product.category || "",
    categoryTitle: product.categoryTitle || category?.title || category?.name || "",
    imageGallery,
    imageUrl: product.imageUrl || imageGallery[0]?.imageUrl || "",
  }
}

function normalizeCategory(category) {
  return {
    ...category,
    slug: category.slug || category.id || category._id || "",
    title: category.title || category.name || category.label || "",
  }
}

function asList(data, transform) {
  const items = Array.isArray(data)
    ? data
    : data?.items
      || data?.products
      || data?.categories
      || data?.data?.items
      || data?.data?.products
      || data?.data?.categories
      || data?.data
      || []
  return Array.isArray(items) ? items.map(transform) : []
}

export const productService = {
  async getProducts() {
    const { data } = await apiClient.get("/products")
    return asList(data, normalizeProduct)
  },
  async getProductById(id) {
    const { data } = await apiClient.get(`/products/${encodeURIComponent(id)}`)
    const product = data?.product || data?.data?.product || data?.data || data
    return product ? normalizeProduct(product) : null
  },
  async searchProducts({ query = "", categoryId = "all" } = {}) {
    const { data } = await apiClient.get("/products", {
      params: { search: query, category: categoryId },
    })
    const items = asList(data, normalizeProduct)
    return { items, total: data?.total || items.length }
  },
  async getCategories() {
    const { data } = await apiClient.get("/categories")
    return asList(data, normalizeCategory)
  },
}
