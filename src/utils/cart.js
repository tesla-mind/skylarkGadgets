export function cartKey(productId, specId) {
  return `${productId}|${specId}`
}

export function calculateTotals(items, products, promoPercent = 0) {
  let subtotal = 0
  let itemCount = 0
  const lines = Object.values(items).map((item) => {
    const product = products.find((entry) => entry.id === item.productId)
    const spec = product?.specs.find((entry) => entry.id === item.specId)
    const unitPrice = (product?.price || 0) + (spec?.delta || 0)
    const lineTotal = unitPrice * item.qty
    subtotal += lineTotal
    itemCount += item.qty
    return { ...item, product, spec, unitPrice, lineTotal }
  })
  const discount = promoPercent ? Math.round(subtotal * (promoPercent / 100)) : 0
  return { subtotal, discount, total: subtotal - discount, itemCount, lines }
}
