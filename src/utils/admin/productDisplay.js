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

function conditionFromAttributes(attributes) {
  const entries = Array.isArray(attributes)
    ? attributes.map((attribute) => [
      attribute?.name
        || attribute?.attributeName
        || attribute?.attribute?.name
        || attribute?.attribute?.attributeName
        || attribute?.key
        || attribute?.slug
        || "",
      attribute?.value
        ?? attribute?.attributeValue
        ?? attribute?.customValue
        ?? attribute?.option?.value
        ?? attribute?.option?.name
        ?? attribute?.optionValue,
    ])
    : Object.entries(attributes || {})
  const value = entries.find(([key]) => /condition|grade/i.test(String(key)))?.[1]
  return displayValue(value)
}

export function getProductCondition(product) {
  const variants = Array.isArray(product.variants) ? product.variants : []
  const values = [
    product.condition,
    product.productCondition,
    ...variants.map((variant) => variant?.condition),
    ...variants.map((variant) => conditionFromAttributes(variant?.attributes)),
  ]
  return values.map(displayValue).find(Boolean) || ""
}

function numericPrice(value) {
  if (value == null || value === "") return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

export function getProductPrice(product) {
  for (const value of [product.price, product.minPrice, product.startingPrice]) {
    const price = numericPrice(value)
    if (price != null) return formatNaira(price)
  }

  const prices = (Array.isArray(product.variants) ? product.variants : [])
    .map((variant) => numericPrice(variant?.price))
    .filter((price) => price != null)
  if (!prices.length) return "—"
  const minimum = Math.min(...prices)
  const maximum = Math.max(...prices)
  return minimum === maximum
    ? formatNaira(minimum)
    : `${formatNaira(minimum)} – ${formatNaira(maximum)}`
}
