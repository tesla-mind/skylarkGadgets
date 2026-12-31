import { useEffect, useMemo, useState } from "react"
import { useOutletContext } from "react-router-dom"
import { FiArrowRight, FiBox, FiPlus, FiTag, FiFileText } from "react-icons/fi"
import { getCategories, getProducts } from "../../utils/admin/api.js"
import { formatNaira } from "../../utils/admin/constants.js"
import { productMatchesSearch } from "../../utils/admin/search.js"
import { createUniqueKeys } from "../../utils/uniqueKeys.js"

export default function Overview({ onAdd, onEdit, onGoProducts }) {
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
        if (active) setError(loadError.message || "Could not load catalog data.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  const activeCount = products.filter((product) => product.isActive).length
  const inactiveCount = products.filter((product) => !product.isActive).length
  const activeCategoryCount = categories.length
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
  console.log("[AdminOverview RecentProducts]", recent)

  const metrics = [
    { label: "Active Products", value: activeCount, icon: FiBox, color: "bg-blue-50 text-blue-700" },
    { label: "Categories", value: activeCategoryCount, icon: FiTag, color: "bg-violet-50 text-violet-700" },
    { label: "Inactive Products", value: inactiveCount, icon: FiFileText, color: "bg-slate-100 text-slate-700" },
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
          <section aria-label="Catalog summary" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {metrics.map(({ label, value, icon: Icon, color }) => (
              <article key={label} className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                <span className={`grid h-9 w-9 place-items-center rounded-lg ${color}`}><Icon aria-hidden /></span>
                <p className="mt-4 text-2xl font-bold tabular-nums">{value}</p>
                <p className="mt-0.5 text-xs font-medium text-slate-500 sm:text-sm">{label}</p>
              </article>
            ))}
          </section>

          <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
            <section className="min-w-0 rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-5">
                <div><h2 className="font-bold">Catalog by category</h2><p className="mt-0.5 text-xs text-slate-500">Products grouped by storefront category</p></div>
                <button type="button" onClick={onGoProducts} className="shrink-0 text-xs font-semibold text-blue-700 hover:text-blue-800">View catalog <FiArrowRight aria-hidden className="ml-1 inline" /></button>
              </div>
              <div className="divide-y divide-slate-100 px-4 sm:px-5">
                {categories.length ? categories.map((category, index) => {
                  const count = products.filter((product) => product.category === category.slug).length
                  const activeCount = products.filter((product) => product.category === category.slug && product.isActive).length
                  const width = products.length ? `${Math.max(4, (count / products.length) * 100)}%` : "0%"
                  return (
                    <div key={categoryKeys[index]} className="flex items-center gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 text-sm"><span className="truncate font-medium">{category.title}</span><span className="shrink-0 text-xs tabular-nums text-slate-500">{activeCount} active · {count} total</span></div>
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
                        <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${product.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{product.isActive ? "Active" : "Inactive"}</span>
                        <button type="button" disabled={!product.backendId} onClick={() => onEdit(product.backendId)} className="shrink-0 text-xs font-semibold text-blue-700 disabled:cursor-not-allowed disabled:opacity-40">Edit</button>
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
