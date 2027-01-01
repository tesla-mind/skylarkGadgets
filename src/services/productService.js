import { apiClient } from "./apiClient.js"
import {
  filterVisibleCategories,
  normalizeCategory as normalizeCategorySlug,
} from "../utils/storefront/categories.js"

function normalizeActiveStatus(value) {
  if (value == null) return value
  if (typeof value === "boolean") return value
  if (typeof value === "number") return value === 0 ? false : value === 1 ? true : null
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase()
    if (["false", "0", "inactive", "no", ""].includes(normalized)) return false
    if (["true", "1", "active", "yes"].includes(normalized)) return true
  }
  return null
}

function normalizeProduct(product) {
  const images = Array.isArray(product.images) ? product.images : []
  const imageGallery = images.map((image, index) => {
    if (typeof image === "string") {
      return { imageUrl: image, imageFile: image, isPrimary: false, sortOrder: index }
    }
    if (!image || typeof image !== "object") return null
    return {
      ...image,
      imageUrl: image.url || image.secureUrl || image.secure_url || image.imageUrl || "",
      imageFile: image.publicId || image.public_id || image.id || image.url || `image-${index}`,
      isPrimary: Boolean(image.isPrimary ?? image.is_primary),
      sortOrder: image.sortOrder ?? index,
    }
  }).filter((image) => image?.imageUrl)
    .sort((left, right) => Number(right.isPrimary) - Number(left.isPrimary)
      || Number(left.sortOrder) - Number(right.sortOrder))
  const primaryImage = imageGallery.find((image) => image.isPrimary) || imageGallery[0]
  const standalonePrimaryImage = product.primaryImage
  const standalonePrimaryUrl = typeof standalonePrimaryImage === "string"
    ? standalonePrimaryImage
    : standalonePrimaryImage?.url || standalonePrimaryImage?.imageUrl
      || standalonePrimaryImage?.secureUrl || standalonePrimaryImage?.secure_url || ""
  const fallbackImage = typeof product.imageUrl === "string" ? product.imageUrl
    : typeof product.image === "string" ? product.image
      : product.image?.url || product.image?.imageUrl || ""
  const categories = Array.isArray(product.categories) ? product.categories : []
  const categoryReferences = [
    ...(product.category && typeof product.category === "object" ? [product.category] : []),
    ...categories,
  ]
  const category = categoryReferences.find((item) => (
    item?.slug || item?.name || item?.title || item?.label
  )) || categoryReferences[0]
  const categoryId = category?.categoryId ?? category?.id ?? category?._id
  const categoryName = category?.name || category?.title || category?.label
  const categorySlug = category?.slug
    || (categoryName ? normalizeCategorySlug(categoryName) : "")
    || (categoryId == null ? "" : String(categoryId))
  const variants = Array.isArray(product.variants) ? product.variants : []
  const firstVariant = variants.find((variant) => variant?.price != null) || variants[0]
  const categoryTitle = categories
    .map((item) => item?.title || item?.name || item?.slug)
    .filter(Boolean)
    .join(", ")
  return {
    ...product,
    id: product.productId ?? product.id ?? product._id,
    isActive: normalizeActiveStatus(product.isActive),
    category: categorySlug
      || (typeof product.category === "string" ? normalizeCategorySlug(product.category) : ""),
    categoryId: product.categoryId ?? categoryId,
    categoryTitle: product.categoryTitle || category?.title || category?.name || categoryTitle,
    price: product.price ?? firstVariant?.price,
    imageGallery,
    imageUrl: primaryImage?.imageUrl || standalonePrimaryUrl || fallbackImage,
  }
}

function unwrapProductResponse(data) {
  const product = data?.product ?? data?.data?.product ?? data?.data ?? data
  return product && typeof product === "object" && !Array.isArray(product) ? product : null
}

function normalizeCategoryRecord(category) {
  const categoryId = category?.categoryId ?? category?.id ?? category?._id
  const slug = typeof category?.slug === "string" ? category.slug.trim() : ""
  const name = category?.name || category?.title || category?.label || ""
  return {
    ...category,
    slug: slug || (name ? normalizeCategorySlug(name) : "")
      || (categoryId == null ? "" : String(categoryId)),
    title: category?.title || name,
  }
}

function asList(data, transform) {
  let items = data
  for (let depth = 0; depth < 4 && !Array.isArray(items); depth += 1) {
    if (!items || typeof items !== "object") return []
    items = items.items ?? items.products ?? items.categories ?? items.data
  }
  return Array.isArray(items) ? items.map(transform) : []
}

export const productService = {
  async getProducts() {
    const { data } = await apiClient.get("/products")
    console.log("[PRODUCTS_ALL]", data)
    return asList(data, normalizeProduct)
  },
  async getProductById(id) {
    if (id == null || String(id).trim() === "") {
      throw new Error("A product ID is required to load product details.")
    }
    const { data } = await apiClient.get(`/products/${encodeURIComponent(id)}`)
    console.log("[PRODUCT_BY_ID]", data)
    const product = unwrapProductResponse(data)
    return product ? normalizeProduct(product) : null
  },
  async searchProducts({ query = "", categoryId = "all" } = {}) {
    const { data } = await apiClient.get("/products", {
      params: { search: query, category: categoryId },
    })
    console.log("[PRODUCTS_SEARCH]", data)
    const items = asList(data, normalizeProduct)
    return { items, total: data?.total || items.length }
  },
  async getCategories() {
    const { data } = await apiClient.get("/categories")
    console.log("[CATEGORIES]", data)
    return filterVisibleCategories(asList(data, normalizeCategoryRecord))
  },
}
