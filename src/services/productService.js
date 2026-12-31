import { apiClient } from "./apiClient.js"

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
  const categories = Array.isArray(product.categories) ? product.categories : []
  const category = product.category && typeof product.category === "object"
    ? product.category
    : categories[0]
  const variants = Array.isArray(product.variants) ? product.variants : []
  const categoryTitle = categories
    .map((item) => item?.title || item?.name || item?.slug)
    .filter(Boolean)
    .join(", ")
  return {
    ...product,
    id: product.productId ?? product.id ?? product._id,
    category: category?.slug || category?.id || category?._id || category?.name || category?.title || product.category || "",
    categoryTitle: product.categoryTitle || category?.title || category?.name || categoryTitle,
    price: product.price ?? variants.find((variant) => variant?.price != null)?.price,
    imageGallery,
    imageUrl: primaryImage?.imageUrl || product.imageUrl || "",
  }
}

function unwrapProductResponse(data) {
  const product = data?.product ?? data?.data?.product ?? data?.data ?? data
  return product && typeof product === "object" && !Array.isArray(product) ? product : null
}

function normalizeCategory(category) {
  const categoryId = category?.categoryId ?? category?.id ?? category?._id
  const slug = typeof category?.slug === "string" ? category.slug.trim() : ""
  return {
    ...category,
    slug: slug || (categoryId == null ? "" : String(categoryId)),
    title: category?.title || category?.name || category?.label || "",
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
    return asList(data, normalizeCategory)
  },
}
