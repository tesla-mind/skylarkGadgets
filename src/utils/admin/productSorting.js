function createdAtTimestamp(product) {
  const value = product.createdAt ?? product.created_at
  if (value == null || value === "") return null
  const timestamp = new Date(value).getTime()
  return Number.isFinite(timestamp) ? timestamp : null
}

function productId(product) {
  const value = product.backendId ?? product.productId ?? product._id ?? product.id
  return value == null ? "" : String(value)
}

function compareIdsDescending(left, right) {
  const leftId = productId(left)
  const rightId = productId(right)
  const numericPattern = /^[+-]?\d+$/
  if (numericPattern.test(leftId) && numericPattern.test(rightId)) {
    const difference = Number(rightId) - Number(leftId)
    if (Number.isFinite(difference) && difference !== 0) return difference
  }
  return rightId.localeCompare(leftId, undefined, { numeric: true, sensitivity: "base" })
    || rightId.localeCompare(leftId)
}

export function sortProductsNewestFirst(products) {
  return [...products].sort((left, right) => {
    const leftCreatedAt = createdAtTimestamp(left)
    const rightCreatedAt = createdAtTimestamp(right)
    if (leftCreatedAt != null && rightCreatedAt != null && leftCreatedAt !== rightCreatedAt) {
      return rightCreatedAt - leftCreatedAt
    }
    if (leftCreatedAt != null && rightCreatedAt == null) return -1
    if (leftCreatedAt == null && rightCreatedAt != null) return 1

    return compareIdsDescending(left, right)
      || String(right.slug || right.name || "").localeCompare(
        String(left.slug || left.name || ""),
        undefined,
        { numeric: true, sensitivity: "base" },
      )
  })
}
