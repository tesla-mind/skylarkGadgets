import { useEffect, useMemo, useState } from "react"
import { useOutletContext } from "react-router-dom"
import { FiArrowRight, FiBox, FiPlus, FiTag, FiFileText } from "react-icons/fi"
import { getProducts } from "../../utils/admin/api.js"
import { CATEGORIES, formatNaira } from "../../utils/admin/constants.js"
import { productMatchesSearch } from "../../utils/admin/search.js"

export default function Overview({ onAdd, onEdit, onGoProducts }) {
  const context = useOutletContext() || {}
  const searchQuery = context.searchQuery || ""
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true
    getProducts()
      .then((result) => {
        if (active) setProducts(result)
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Could not load catalog data.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  const liveCount = products.filter((product) => product.status === "live").length
  const draftCount = products.filter((product) => product.status === "draft").length
  const activeCategoryCount = new Set(products.map((product) => product.category).filter(Boolean)).size
  const recent = useMemo(() => [...products]
    .filter((product) => productMatchesSearch(product, searchQuery))
    .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0).getTime() - new Date(a.updatedAt || a.createdAt || 0).getTime())
    .slice(0, 5), [products, searchQuery])

  const metrics = [
    { label: "Live Products", value: liveCount, icon: FiBox, color: "bg-[var(--surface-2)] text-[var(--blue)]" },
    { label: "Categories", value: activeCategoryCount, icon: FiTag, color: "bg-violet-50 text-violet-700" },
    { label: "Drafts", value: draftCount, icon: FiFileText, color: "bg-[var(--surface-2)] text-[var(--text)]" },
  ]

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--blue)]">Store overview</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Overview</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">A current view of your product catalog.</p>
        </div>
        <button type="button" onClick={onAdd} className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-[var(--blue)] px-4 text-sm font-bold text-white hover:bg-[var(--blue)] sm:w-auto">
          <FiPlus aria-hidden /> Post Product
        </button>
      </header>

      {error && <p role="alert" className="rounded-lg border border-[var(--danger-text)] bg-[var(--danger-bg)] px-4 py-3 text-sm text-[var(--danger-text)]">{error}</p>}

      {loading ? (
        <p className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 text-sm text-[var(--muted)]">Loading overview…</p>
      ) : (
        <>
          <section aria-label="Catalog summary" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {metrics.map(({ label, value, icon: Icon, color }) => (
              <article key={label} className="min-w-0 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5">
                <span className={`grid h-9 w-9 place-items-center rounded-lg ${color}`}><Icon aria-hidden /></span>
                <p className="mt-4 text-2xl font-bold tabular-nums">{value}</p>
                <p className="mt-0.5 text-xs font-medium text-[var(--muted)] sm:text-sm">{label}</p>
              </article>
            ))}
          </section>

          <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
            <section className="min-w-0 rounded-xl border border-[var(--line)] bg-[var(--surface)]">
              <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] px-4 py-4 sm:px-5">
                <div><h2 className="font-bold">Catalog by category</h2><p className="mt-0.5 text-xs text-[var(--muted)]">Products grouped by storefront category</p></div>
                <button type="button" onClick={onGoProducts} className="shrink-0 text-xs font-semibold text-[var(--blue)] hover:text-[var(--blue)]">View catalog <FiArrowRight aria-hidden className="ml-1 inline" /></button>
              </div>
              <div className="divide-y divide-[var(--line)] px-4 sm:px-5">
                {CATEGORIES.map((category) => {
                  const count = products.filter((product) => product.category === category.slug).length
                  const live = products.filter((product) => product.category === category.slug && product.status === "live").length
                  const width = products.length ? `${Math.max(4, (count / products.length) * 100)}%` : "0%"
                  return (
                    <div key={category.slug} className="flex items-center gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 text-sm"><span className="truncate font-medium">{category.title}</span><span className="shrink-0 text-xs tabular-nums text-[var(--muted)]">{live} live · {count} total</span></div>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--surface-2)]"><div className="h-full rounded-full bg-[var(--blue)]" style={{ width }} /></div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>

            <section className="min-w-0 overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)]">
              <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] px-4 py-4 sm:px-5">
                <div><h2 className="font-bold">Recent products</h2><p className="mt-0.5 text-xs text-[var(--muted)]">Latest changes in the catalog</p></div>
                <button type="button" onClick={onGoProducts} className="shrink-0 text-xs font-semibold text-[var(--blue)]">View all</button>
              </div>
              {recent.length ? (
                <ul className="divide-y divide-[var(--line)]">
                  {recent.map((product) => {
                    const image = product.images?.[0] || product.image || product.imageUrl
                    return (
                      <li key={product.id} className="flex min-w-0 items-center gap-3 px-4 py-3 sm:px-5">
                        <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--surface-2)]">
                          {image ? <img src={image} alt="" className="h-full w-full object-contain" /> : <span aria-hidden className="h-5 w-5 rounded border border-dashed border-[var(--line)]" />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{product.name || "Untitled product"}</p>
                          <p className="truncate text-xs text-[var(--muted)]">{CATEGORIES.find((item) => item.slug === product.category)?.title || product.category || "—"} · {formatNaira(product.price)}</p>
                        </div>
                        <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${product.status === "draft" ? "bg-[var(--surface-2)] text-[var(--muted)]" : "bg-[var(--success-bg)] text-[var(--success-text)]"}`}>{product.status === "draft" ? "Draft" : "Live"}</span>
                        <button type="button" onClick={() => onEdit(product.id)} className="shrink-0 text-xs font-semibold text-[var(--blue)]">Edit</button>
                      </li>
                    )
                  })}
                </ul>
              ) : <p className="px-5 py-8 text-center text-sm text-[var(--muted)]">{products.length ? "No products match your search." : "Products you add will appear here."}</p>}
            </section>
          </div>
        </>
      )}
    </div>
  )
}
