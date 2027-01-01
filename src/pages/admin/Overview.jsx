import { useEffect, useMemo, useState } from "react"
import { useOutletContext } from "react-router-dom"
import { FiArrowRight, FiPlus } from "react-icons/fi"
import { getAdminUserMessage, getCategories, getProducts } from "../../utils/admin/api.js"
import { formatNaira } from "../../utils/admin/constants.js"
import { productMatchesSearch } from "../../utils/admin/search.js"
import { productBelongsToCategory } from "../../utils/storefront/categories.js"
import { createUniqueKeys } from "../../utils/uniqueKeys.js"

function dedupeProducts(products) {
  const seenIds = new Set()
  return products.filter((product) => {
    const ids = [product.productId, product.id, product.backendId, product._id]
      .filter((value) => value != null && String(value).trim() !== "")
      .map((value) => String(value).trim())
    if (!ids.length) return true
    if (ids.some((id) => seenIds.has(id))) return false
    ids.forEach((id) => seenIds.add(id))
    return true
  })
}

function readCount(...values) {
  for (const value of values) {
    if (value == null || value === "") continue
    const count = Number(value)
    if (Number.isSafeInteger(count) && count >= 0) return count
  }
  return null
}

function getBackendCategoryCount(category, type) {
  const counts = category.counts || category.productCounts || {}
  return type === "active"
    ? readCount(category.activeProductCount, category.activeProductsCount, category.activeCount, counts.active, counts.activeCount, counts.activeProducts)
    : readCount(category.productCount, category.totalProductCount, category.productsCount, category.totalCount, counts.total, counts.totalCount, counts.totalProducts)
}

export default function Overview({ onAdd, onGoProducts }) {
  const context = useOutletContext() || {}
  const searchQuery = context.searchQuery || ""
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true
    Promise.all([getProducts(), getCategories()])
      .then(([result, availableCategories]) => {
        if (active) {
          setProducts(result)
          setCategories(availableCategories)
        }
      })
      .catch((loadError) => {
        if (active) setError(getAdminUserMessage(loadError))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  const uniqueProducts = useMemo(() => dedupeProducts(products), [products])
  const activeCount = uniqueProducts.filter((product) => product.isActive === true).length
  const inactiveCount = uniqueProducts.filter((product) => product.isActive === false).length
  const unknownStatusCount = uniqueProducts.length - activeCount - inactiveCount
  const activeCategoryCount = categories.length
  const categoryCounts = useMemo(() => {
    const hasProductRecords = uniqueProducts.length > 0
    return categories.map((category) => {
      const matchingProducts = hasProductRecords
        ? uniqueProducts.filter((product) => productBelongsToCategory(product, category))
        : []
      const activeCount = hasProductRecords
        ? matchingProducts.filter((product) => product.isActive === true).length
        : getBackendCategoryCount(category, "active") ?? 0
      const totalCount = hasProductRecords
        ? matchingProducts.length
        : Math.max(getBackendCategoryCount(category, "total") ?? 0, activeCount)
      return { category, totalCount, activeCount }
    })
  }, [categories, uniqueProducts])
  const recent = useMemo(() => [...products]
    .filter((product) => productMatchesSearch(product, searchQuery))
    .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0).getTime() - new Date(a.updatedAt || a.createdAt || 0).getTime())
    .slice(0, 5), [products, searchQuery])
  const categoryKeys = createUniqueKeys(categories, (category) => (
    category.backendId || category.key || category.slug
  ), "overview-category")
  const recentProductKeys = createUniqueKeys(recent, (product) => (
    product.backendId || product.productId || product.id || product._id || product.key
  ), "overview-product")
  const maxCategoryTotal = categoryCounts.reduce((maximum, item) => Math.max(maximum, item.totalCount), 0)
  const metrics = [
    { label: "Active Products", value: activeCount },
    { label: "Categories", value: activeCategoryCount },
    { label: "Inactive Products", value: inactiveCount },
  ]

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#1456F0]">Store overview</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Overview</h1>
          <p className="mt-1 text-sm text-slate-500">A current view of your product catalog.</p>
        </div>
        <button type="button" onClick={onAdd} className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#1456F0] px-4 text-sm font-bold text-white hover:bg-blue-700 sm:w-auto">
          <FiPlus aria-hidden /> Post Product
        </button>
      </header>

      {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

      {loading ? (
        <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">Loading overview…</p>
      ) : (
        <>
          <section aria-label="Catalog summary" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {metrics.map(({ label, value }) => (
              <article key={label} className="min-w-0 rounded-xl border px-4 py-3.5" style={{ backgroundColor: "var(--surface)", borderColor: "var(--line)" }}>
                <p className="text-xs font-medium sm:text-sm" style={{ color: "var(--muted)" }}>{label}</p>
                <p className="mt-1 text-2xl font-bold leading-none tabular-nums" style={{ color: "var(--text)" }}>{value}</p>
              </article>
            ))}
          </section>
          {unknownStatusCount > 0 && <p role="status" className="text-xs text-amber-700">{unknownStatusCount} product{unknownStatusCount === 1 ? "" : "s"} have no confirmed active status in the catalog response.</p>}

          <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
            <section className="min-w-0 rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-5">
                <div><h2 className="font-bold">Catalog by category</h2><p className="mt-0.5 text-xs text-slate-500">Products grouped by storefront category</p></div>
                <button type="button" onClick={onGoProducts} className="shrink-0 text-xs font-semibold text-blue-700 hover:text-blue-800">View catalog <FiArrowRight aria-hidden className="ml-1 inline" /></button>
              </div>
              <div className="divide-y divide-slate-100 px-4 sm:px-5">
                {categoryCounts.length ? categoryCounts.map(({ category, totalCount, activeCount }, index) => {
                  const width = maxCategoryTotal > 0
                    ? `${Math.min(100, (activeCount / maxCategoryTotal) * 100)}%`
                    : "0%"
                  return (
                    <div key={categoryKeys[index]} className="flex items-center gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 text-sm"><span className="truncate font-medium">{category.title || category.name || category.slug}</span><span className="shrink-0 text-xs tabular-nums text-slate-500">{activeCount} active · {totalCount} total</span></div>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-[#1456F0]" style={{ width }} /></div>
                      </div>
                    </div>
                  )
                }) : <p className="py-6 text-center text-sm text-slate-500">No category data available yet.</p>}
              </div>
            </section>

            <section className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-5">
                <div><h2 className="font-bold">Recent products</h2><p className="mt-0.5 text-xs text-slate-500">Latest changes in the catalog</p></div>
                <button type="button" onClick={onGoProducts} className="shrink-0 text-xs font-semibold text-blue-700">View all</button>
              </div>
              {recent.length ? (
                <ul className="divide-y divide-slate-100">
                  {recent.map((product, index) => {
                    const image = product.images?.[0] || product.image || product.imageUrl
                    return (
                      <li key={recentProductKeys[index]} className="flex min-w-0 items-center gap-3 px-4 py-3 sm:px-5">
                        <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                          {image ? <img src={image} alt="" className="h-full w-full object-contain" /> : <span aria-hidden className="h-5 w-5 rounded border border-dashed border-slate-300" />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{product.name || "Data not available yet."}</p>
                          <p className="truncate text-xs text-slate-500">{categories.find((item) => item.slug === product.category)?.title || product.category || "—"} · {formatNaira(product.price)}</p>
                        </div>
                        <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${product.isActive === true ? "bg-emerald-50 text-emerald-700" : product.isActive === false ? "bg-slate-100 text-slate-600" : "bg-amber-50 text-amber-700"}`}>{product.isActive === true ? "Active" : product.isActive === false ? "Inactive" : "Status unavailable"}</span>
                      </li>
                    )
                  })}
                </ul>
              ) : <p className="px-5 py-8 text-center text-sm text-slate-500">{products.length ? "No products match your search." : "No data available yet."}</p>}
            </section>
          </div>
        </>
      )}
    </div>
  )
}
