export function normalizeSlug(value) {
  if (value == null) return ""
  return String(value)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
}

export function normalizeCategory(value) {
  return normalizeSlug(value)
}

const EXCLUDED_CATEGORY_NAMES = new Set(["postman demo category updated"])

export function filterVisibleCategories(categories) {
  if (!Array.isArray(categories)) return []
  return categories.filter((category) => {
    const name = typeof category === "string"
      ? category
      : [category?.name, category?.title, category?.label]
        .find((value) => value != null && String(value).trim() !== "") || ""
    return !EXCLUDED_CATEGORY_NAMES.has(String(name).trim().toLowerCase())
  })
}

export function getCategorySlug(category) {
  if (!category || typeof category !== "object") return normalizeSlug(category)
  return normalizeSlug(category.slug || category.name || category.title || "")
}

function asReferences(value) {
  return Array.isArray(value) ? value : value == null ? [] : [value]
}

function referenceIds(reference) {
  if (!reference || typeof reference !== "object") {
    return reference == null || String(reference).trim() === "" ? [] : [String(reference).trim()]
  }
  return [
    reference.categoryId,
    reference.category_id,
    reference.backendId,
    reference.id,
    reference._id,
  ]
    .filter((id) => id != null && String(id).trim() !== "")
    .map((id) => String(id).trim())
}

function referenceSlugs(reference) {
  return reference && typeof reference === "object"
    ? [reference.slug, reference.categorySlug, reference.category_slug]
    : [reference]
}

function referenceNames(reference) {
  return reference && typeof reference === "object"
    ? [reference.name, reference.title, reference.categoryName, reference.category_name]
    : [reference]
}

function normalizedValues(values) {
  return values.map(normalizeSlug).filter(Boolean)
}

export function productBelongsToCategory(product, category) {
  const productReferences = [
    ...asReferences(product.categories),
    ...asReferences(product.category),
    ...asReferences(product.categoryIds),
    product.categoryId,
    product.category_id,
  ]
  const categoryIds = new Set(referenceIds(category))
  if (productReferences.some((reference) => referenceIds(reference).some((id) => categoryIds.has(id)))) {
    return true
  }

  const categorySlug = getCategorySlug(category)
  const productSlugs = normalizedValues([
    product.categorySlug,
    product.category_slug,
    ...asReferences(product.categories).flatMap(referenceSlugs),
    ...asReferences(product.category).flatMap((reference) => [
      ...referenceSlugs(reference),
      ...referenceNames(reference),
    ]),
    product.categoryName,
    product.category_name,
  ])
  if (categorySlug && productSlugs.includes(categorySlug)) return true

  const categoryNames = new Set(normalizedValues([
    category?.name,
    category?.title,
    category?.categoryName,
    category?.category_name,
  ]))
  const productNames = normalizedValues([
    product.categoryName,
    product.category_name,
    ...asReferences(product.categories).flatMap(referenceNames),
    ...asReferences(product.category).flatMap(referenceNames),
  ])
  return productNames.some((name) => categoryNames.has(name))
}
