import { formatNaira } from "./constants.js"

function categoryIdentifier(value) {
  if (value && typeof value === "object") {
    return value.categoryId ?? value.id ?? value._id ?? value.backendId ?? value.slug
  }
  return value
}

function displayValue(value) {
  if (value && typeof value === "object") {
    return value.name || value.title || value.value || value.label || ""
  }
  return value == null ? "" : String(value).trim()
}

export function getCategoryLabel(product, categoryMap) {
  const categoryRecord = product.category && typeof product.category === "object"
    ? product.category
    : null
  const relatedCategory = Array.isArray(product.categories) ? product.categories[0] : null
  const directLabel = product.categoryName
    || categoryRecord?.name
    || categoryRecord?.title
    || relatedCategory?.name
    || relatedCategory?.title
  if (directLabel) return displayValue(directLabel)

  const categoryIds = Array.isArray(product.categoryIds)
    ? product.categoryIds
    : [product.categoryId].filter((id) => id != null && id !== "")
  const identifiers = [
    ...categoryIds,
    relatedCategory,
    categoryRecord || product.category,
  ]
  for (const value of identifiers) {
    const id = categoryIdentifier(value)
    const category = id == null ? null : categoryMap.get(String(id))
    if (category) return category.title || category.name || category.slug || ""
  }

  return typeof product.category === "string" ? product.category : ""
}

function numericPrice(value) {
  if (value == null || value === "") return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

export function getProductPrice(product) {
  const prices = (Array.isArray(product.variants) ? product.variants : [])
    .map((variant) => numericPrice(variant?.price))
    .filter((price) => price != null)
  if (prices.length) return formatNaira(Math.min(...prices))
  for (const value of [product.minPrice, product.startingPrice, product.price]) {
    const price = numericPrice(value)
    if (price != null) return formatNaira(price)
  }
  return "—"
}

export function hasNoActiveReturnedVariants(product) {
  return product?.isActive === true
    && Array.isArray(product.variants)
    && !product.variants.some((variant) => variant?.isActive === true)
}
