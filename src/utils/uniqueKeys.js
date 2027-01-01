export function createUniqueKeys(items, getIdentifier, prefix) {
  const identifiers = items.map((item, index) => {
    const identifier = getIdentifier(item, index)
    return identifier == null ? "" : String(identifier).trim()
  })
  const counts = new Map()
  identifiers.forEach((identifier) => {
    if (identifier) counts.set(identifier, (counts.get(identifier) || 0) + 1)
  })

  return identifiers.map((identifier, index) => (
    identifier && counts.get(identifier) === 1
      ? `${prefix}:id:${identifier}`
      : `${prefix}:index:${index}`
  ))
}
