export function normalizeCategory(value) {
  return String(value || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\s+/g, "-")
}

function asReferences(value) {
  return Array.isArray(value) ? value : value == null ? [] : [value]
}

function referenceIds(reference) {
  if (!reference || typeof reference !== "object") {
    return reference == null || String(reference).trim() === "" ? [] : [String(reference)]
  }
  return [
    reference.categoryId,
    reference.category_id,
    reference.backendId,
    reference.id,
    reference._id,
  ]
    .filter((id) => id != null && String(id).trim() !== "")
    .map(String)
}

function referenceNames(reference) {
  const values = reference && typeof reference === "object"
    ? [
      reference.name,
      reference.title,
      reference.slug,
      reference.categoryName,
      reference.category_name,
      reference.categorySlug,
      reference.category_slug,
    ]
    : [reference]
  return values
    .filter((value) => typeof value === "string" && value.trim())
    .map(normalizeCategory)
    .filter(Boolean)
}

export function productBelongsToCategory(product, category) {
  const productReferences = [
    ...asReferences(product.categories),
    ...asReferences(product.category),
    ...asReferences(product.categoryIds),
    product.categoryId,
    product.category_id,
    product.categoryName,
    product.category_name,
    product.categorySlug,
    product.category_slug,
  ]
  const categoryIds = new Set(referenceIds(category))
  const categoryNames = new Set(referenceNames(category))
  return productReferences.some((reference) => (
    referenceIds(reference).some((id) => categoryIds.has(id))
    || referenceNames(reference).some((name) => categoryNames.has(name))
  ))
}
