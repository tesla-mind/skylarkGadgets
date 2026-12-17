export function filterProducts(products, { query = '', categoryId = 'all' } = {}) {
  const normalizedQuery = query.trim().toLowerCase()

  return products.filter((product) =>
    (categoryId === 'all' || product.categoryId === categoryId)
    && product.name.trim().toLowerCase().includes(normalizedQuery),
  )
}
