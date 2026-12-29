import { useEffect, useMemo, useState } from "react"
import { useOutletContext } from "react-router-dom"
import { FiEdit2, FiPlus, FiSearch, FiTrash2 } from "react-icons/fi"
import { deleteProduct, getProducts, setProductStatus } from "../../utils/admin/api.js"
import { CATEGORIES, formatNaira } from "../../utils/admin/constants.js"
import { productMatchesSearch } from "../../utils/admin/search.js"

const STATUS_FILTERS = ["All", "Live", "Draft"]

function ProductState({ status }) {
  const isDraft = status === "draft"
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${isDraft ? "bg-[var(--surface-2)] text-[var(--muted)]" : "bg-[var(--success-bg)] text-[var(--success-text)]"}`}>{isDraft ? "Draft" : "Live"}</span>
}

function canPublishProduct(product) {
  const imageCount = product.images?.length || (product.image ? 1 : 0)
  return Boolean(product.name?.trim() && product.category && product.condition && imageCount >= 1 && imageCount <= 4)
}

function ProductImage({ product, className }) {
  const image = product.images?.[0] || product.image || product.imageUrl
  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--surface)] ${className}`}>
      {image
        ? <img src={image} alt={product.name ? `${product.name} product` : ""} className="h-full w-full object-contain" />
        : <span aria-label="No product photo" className="h-5 w-5 rounded border border-dashed border-[var(--line)]" />}
    </span>
  )
}

export default function Products({ onAdd, onEdit }) {
  const context = useOutletContext() || {}
  const searchQuery = context.searchQuery || ""
  const setSearchQuery = context.setSearchQuery || (() => {})
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("All")
  const [deleteId, setDeleteId] = useState("")

  async function load() {
    try {
      setItems(await getProducts())
      setError("")
    } catch (loadError) {
      setError(loadError.message || "Could not load products.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    getProducts()
      .then((products) => {
        if (active) {
          setItems(products)
          setError("")
        }
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Could not load products.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  const shown = useMemo(() => items.filter((product) => {
    if (!productMatchesSearch(product, searchQuery)) return false
    if (categoryFilter !== "all" && product.category !== categoryFilter) return false
    if (statusFilter === "Live" && product.status === "draft") return false
    if (statusFilter === "Draft" && product.status !== "draft") return false
    return true
  }), [categoryFilter, items, searchQuery, statusFilter])

  async function toggle(product) {
    setError("")
    try {
      await setProductStatus(product.id, product.status === "live" ? "draft" : "live")
      await load()
    } catch (actionError) {
      setError(actionError.message || "Could not update product status.")
    }
  }

  async function remove(product) {
    setError("")
    try {
      await deleteProduct(product.id)
      setDeleteId("")
      await load()
    } catch (actionError) {
      setError(actionError.message || "Could not delete this product.")
    }
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--blue)]">Catalog</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Catalog &amp; Products</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">{items.filter((product) => product.status === "live").length} live products · {items.filter((product) => product.status === "draft").length} drafts</p>
        </div>
        <button type="button" onClick={onAdd} className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-[var(--blue)] px-4 text-sm font-bold text-white hover:bg-[var(--blue)] sm:w-auto">
          <FiPlus aria-hidden /> Post Product
        </button>
      </header>

      {error && <p role="alert" className="rounded-lg border border-[var(--danger-text)] bg-[var(--danger-bg)] px-4 py-3 text-sm text-[var(--danger-text)]">{error}</p>}

      <section className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
        <label className="relative block lg:hidden">
          <span className="sr-only">Search catalog</span>
          <FiSearch aria-hidden className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
          <input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search products or category..." className="h-10 w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] pl-9 pr-3 text-sm outline-none focus:border-[var(--focus)] focus:ring-1 focus:ring-[var(--focus)]" />
        </label>
        <div className="mt-1 flex flex-wrap gap-2">
          {[{ slug: "all", title: "All categories" }, ...CATEGORIES].map((category) => {
            const active = categoryFilter === category.slug
            return (
              <button key={category.slug} type="button" aria-pressed={active} onClick={() => setCategoryFilter(category.slug)} className={`min-h-9 rounded-full border px-3 text-xs font-semibold transition ${active ? "border-[var(--blue)] bg-[var(--blue)] text-white" : "border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:bg-[var(--surface-2)]"}`}>
                {category.title}
              </button>
            )
          })}
        </div>
        <div className="mt-3 flex flex-wrap gap-2 border-t border-[var(--line)] pt-3">
          {STATUS_FILTERS.map((status) => (
            <button key={status} type="button" aria-pressed={statusFilter === status} onClick={() => setStatusFilter(status)} className={`min-h-8 rounded-md px-2.5 text-xs font-semibold ${statusFilter === status ? "bg-[var(--surface-2)] text-[var(--blue)]" : "text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"}`}>
              {status}
            </button>
          ))}
        </div>
      </section>

      {loading ? (
        <p className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 text-sm text-[var(--muted)]">Loading catalog…</p>
      ) : shown.length === 0 ? (
        <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] px-5 py-12 text-center">
          <p className="text-sm font-medium text-[var(--muted)]">{items.length ? "No products match these filters." : "No products in the catalog yet."}</p>
          <button type="button" onClick={onAdd} className="mt-4 min-h-10 rounded-lg bg-[var(--blue)] px-4 text-sm font-bold text-white">Post Product</button>
        </div>
      ) : (
        <section className="overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)]">
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="border-b border-[var(--line)] bg-[var(--surface-2)] text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                <tr><th className="px-4 py-3">Product</th><th className="px-3 py-3">Category</th><th className="px-3 py-3">Condition</th><th className="px-3 py-3">Price</th><th className="px-3 py-3">Photos</th><th className="px-3 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr>
              </thead>
              <tbody>
                {shown.map((product) => (
                  <tr key={product.id} className="border-b border-[var(--line)] last:border-0">
                    <td className="px-4 py-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <ProductImage product={product} className="h-11 w-11" />
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{product.name || "Untitled product"}</p>
                          <p className="truncate text-xs text-[var(--muted)]">{product.slug || "Slug pending"}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-[var(--muted)]">{CATEGORIES.find((item) => item.slug === product.category)?.title || product.category || "—"}</td>
                    <td className="px-3 py-3 text-[var(--muted)]">{product.condition || "—"}</td>
                    <td className="px-3 py-3 font-semibold tabular-nums">{formatNaira(product.price)}</td>
                    <td className="px-3 py-3 text-[var(--muted)]">{Math.min(4, product.images?.length || (product.image ? 1 : 0))} / 4</td>
                    <td className="px-3 py-3"><ProductState status={product.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button type="button" onClick={() => onEdit(product.id)} className="inline-flex min-h-9 items-center gap-1 rounded-md px-2 text-xs font-semibold text-[var(--blue)] hover:bg-[var(--surface-2)]"><FiEdit2 aria-hidden />Edit</button>
                        <button type="button" disabled={product.status !== "live" && !canPublishProduct(product)} title={product.status !== "live" && !canPublishProduct(product) ? "Complete required fields and add 1–4 photos before publishing." : undefined} onClick={() => toggle(product)} className="min-h-9 rounded-md px-2 text-xs font-semibold text-[var(--muted)] hover:bg-[var(--surface-2)] disabled:cursor-not-allowed disabled:opacity-40">{product.status === "live" ? "Unpublish" : "Publish"}</button>
                        {deleteId === product.id ? (
                          <span className="flex items-center gap-1 px-2 text-xs"><button type="button" onClick={() => remove(product)} className="font-semibold text-[var(--danger-text)]">Confirm</button><button type="button" onClick={() => setDeleteId("")} className="text-[var(--muted)]">Cancel</button></span>
                        ) : <button type="button" onClick={() => setDeleteId(product.id)} className="inline-flex min-h-9 items-center gap-1 rounded-md px-2 text-xs font-semibold text-[var(--danger-text)] hover:bg-[var(--danger-bg)]"><FiTrash2 aria-hidden />Delete</button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="divide-y divide-[var(--line)] lg:hidden">
            {shown.map((product) => (
              <article key={product.id} className="flex min-w-0 gap-3 p-3 sm:p-4">
                <ProductImage product={product} className="h-16 w-16" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="break-words text-sm font-semibold">{product.name || "Untitled product"}</p>
                    <ProductState status={product.status} />
                  </div>
                  <p className="mt-1 text-xs text-[var(--muted)]">{CATEGORIES.find((item) => item.slug === product.category)?.title || product.category || "—"} · {product.condition || "—"}</p>
                  <p className="mt-1 text-xs font-semibold tabular-nums">{formatNaira(product.price)} <span className="font-normal text-[var(--muted)]">· {Math.min(4, product.images?.length || (product.image ? 1 : 0))} / 4 photos</span></p>
                  <div className="mt-2 flex flex-wrap gap-3">
                    <button type="button" onClick={() => onEdit(product.id)} className="text-xs font-semibold text-[var(--blue)]">Edit</button>
                    <button type="button" disabled={product.status !== "live" && !canPublishProduct(product)} title={product.status !== "live" && !canPublishProduct(product) ? "Complete required fields and add 1–4 photos before publishing." : undefined} onClick={() => toggle(product)} className="text-xs font-semibold text-[var(--muted)] disabled:cursor-not-allowed disabled:opacity-40">{product.status === "live" ? "Unpublish" : "Publish"}</button>
                    {deleteId === product.id ? (
                      <><button type="button" onClick={() => remove(product)} className="text-xs font-semibold text-[var(--danger-text)]">Confirm delete</button><button type="button" onClick={() => setDeleteId("")} className="text-xs text-[var(--muted)]">Cancel</button></>
                    ) : <button type="button" onClick={() => setDeleteId(product.id)} className="text-xs font-semibold text-[var(--danger-text)]">Delete</button>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
