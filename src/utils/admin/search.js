function normalizeText(value) {
  return String(value ?? "").toLowerCase().trim().replace(/\s+/g, " ")
}

function tokenVariants(token) {
  const variants = new Set([token])
  if (token.length <= 3) return variants

  if (token.endsWith("ies") && token.length > 4) {
    variants.add(`${token.slice(0, -3)}y`)
  } else if (/(ch|sh|ss|x|z)es$/.test(token) && token.length > 4) {
    variants.add(token.slice(0, -2))
  } else if (token.endsWith("s") && !token.endsWith("ss") && token.length > 3) {
    variants.add(token.slice(0, -1))
  }

  return variants
}

function asTextValues(value) {
  if (Array.isArray(value)) {
    return value.flatMap((item) => (
      item && typeof item === "object"
        ? Object.values(item)
        : [item]
    ))
  }
  return value == null ? [] : [value]
}

export function productMatchesSearch(product, query) {
  const tokens = normalizeText(query).split(" ").filter(Boolean)
  if (tokens.length === 0) return true

  const searchableText = normalizeText([
    product.name,
    product.brand,
    product.category,
    product.categoryTitle,
    product.slug,
    product.description,
    ...asTextValues(product.tags),
    ...asTextValues(product.filterTags),
    ...asTextValues(product.specs),
  ].filter(Boolean).join(" "))
  const words = searchableText.split(" ")

  return tokens.every((token) => {
    const variants = tokenVariants(token)
    if (token === "ps5") variants.add("playstation")

    return [...variants].some((variant) => {
      if (token.length <= 3 && variant === token) return words.includes(token)
      return searchableText.includes(variant)
        || words.some((word) => tokenVariants(word).has(variant))
    })
  })
}
