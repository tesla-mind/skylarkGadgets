import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useOutletContext } from "react-router-dom"
import { FiPlus } from "react-icons/fi"
import ConfirmDeleteModal from "../../components/admin/ConfirmDeleteModal.jsx"
import AdminProductPreviewModal from "../../components/admin/AdminProductPreviewModal.jsx"
import ProductStatusConfirmModal from "../../components/admin/ProductStatusConfirmModal.jsx"
import { deleteProduct, getAdminUserMessage, getCategories, getProductIdentifier, getProducts, normalizeProductStatusResponse, setProductStatus } from "../../utils/admin/api.js"
import { getCategoryLabel, getProductPrice, hasNoActiveReturnedVariants } from "../../utils/admin/productDisplay.js"
import { sortProductsNewestFirst } from "../../utils/admin/productSorting.js"
import { productMatchesSearch } from "../../utils/admin/search.js"
import { getCategorySlug, productBelongsToCategory } from "../../utils/storefront/categories.js"
import { createUniqueKeys } from "../../utils/uniqueKeys.js"
import { useCatalogStore } from "../../store/useCatalogStore.js"

const STATUS_FILTERS = ["All", "Active", "Inactive"]
const MAX_IMAGES = 6

function ProductState({ isActive }) {
  const label = typeof isActive === "boolean" ? (isActive ? "Active" : "Inactive") : "Status unavailable"
  const styles = isActive === true
    ? "bg-emerald-50 text-emerald-700"
    : isActive === false
      ? "bg-slate-100 text-slate-600"
      : "bg-amber-50 text-amber-700"
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${styles}`}>{label}</span>
}

function getCategoryProductCount(category) {
  for (const value of [
    category.productCount,
    category.totalProductCount,
    category.productsCount,
    category.totalCount,
  ]) {
    if (value == null || value === "") continue
    const count = Number(value)
    if (Number.isSafeInteger(count) && count >= 0) return count
  }
  return null
}

function retainAvailableCategoryFilter(currentFilter, availableCategories) {
  return currentFilter === "all"
    || availableCategories.some((category) => getCategorySlug(category) === currentFilter)
    ? currentFilter
    : "all"
}

function ProductImage({ product, className }) {
  const image = product.images?.[0] || product.image || product.imageUrl
  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden rounded-lg border border-slate-200 bg-white ${className}`}>
      {image
        ? <img src={image} alt={product.name ? `${product.name} product` : ""} className="h-full w-full object-contain" />
        : <span aria-label="No product photo" className="h-5 w-5 rounded border border-dashed border-slate-300" />}
    </span>
  )
}

export default function Products({ onAdd }) {
  const context = useOutletContext() || {}
  const searchQuery = context.searchQuery || ""
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("All")
  const [deletingIds, setDeletingIds] = useState(() => new Set())
  const deletingIdsRef = useRef(new Set())
  const [targetProduct, setTargetProduct] = useState(null)
  const [deleteError, setDeleteError] = useState("")
  const [statusTarget, setStatusTarget] = useState(null)
  const [statusError, setStatusError] = useState("")
  const [statusSubmitting, setStatusSubmitting] = useState(false)
  const statusSubmittingRef = useRef(false)
  const [previewProduct, setPreviewProduct] = useState(null)
  const [toast, setToast] = useState("")
  const toastTimerRef = useRef(null)

  const load = useCallback(async () => {
    try {
      const [products, availableCategories] = await Promise.all([getProducts(), getCategories()])
      setItems(sortProductsNewestFirst(products))
      setCategories(availableCategories)
      setCategoryFilter((currentFilter) => retainAvailableCategoryFilter(currentFilter, availableCategories))
      setError("")
      return true
    } catch (loadError) {
      setError(getAdminUserMessage(loadError))
      return false
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => () => {
    if (toastTimerRef.current !== null) clearTimeout(toastTimerRef.current)
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([getProducts(), getCategories()])
      .then(([products, availableCategories]) => {
        if (!active) return
        setItems(sortProductsNewestFirst(products))
        setCategories(availableCategories)
        setCategoryFilter((currentFilter) => retainAvailableCategoryFilter(currentFilter, availableCategories))
        setError("")
      })
      .catch((loadError) => {
        if (active) setError(getAdminUserMessage(loadError))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  const categoryOptions = useMemo(() => [
    { key: "category-all", slug: "all", title: "All categories" },
    ...categories.map((category) => ({ ...category, slug: getCategorySlug(category) })),
  ], [categories])
  const selectedCategory = categoryFilter === "all"
    ? null
    : categoryOptions.find((category) => category.slug === categoryFilter) || null
  const selectedCategoryProductCount = useMemo(() => {
    if (!selectedCategory) return null
    if (items.length > 0) {
      return items.filter((product) => productBelongsToCategory(product, selectedCategory)).length
    }
    return getCategoryProductCount(selectedCategory)
  }, [items, selectedCategory])
  const categoryHasNoProducts = Boolean(selectedCategory && selectedCategoryProductCount === 0)
  const shown = useMemo(() => sortProductsNewestFirst(items).filter((product) => {
    if (!productMatchesSearch(product, searchQuery)) return false
    if (selectedCategory && !productBelongsToCategory(product, selectedCategory)) return false
    if (statusFilter === "Active" && product.isActive !== true) return false
    if (statusFilter === "Inactive" && product.isActive !== false) return false
    return true
  }), [items, searchQuery, selectedCategory, statusFilter])
  const categoryMap = useMemo(() => {
    const map = new Map()
    categories.forEach((category) => {
      const id = category.backendId || category.id
      if (id != null) map.set(String(id), category)
      const slug = getCategorySlug(category)
      if (slug) map.set(slug, category)
    })
    return map
  }, [categories])
  const categoryKeys = createUniqueKeys(categoryOptions, (category) => (
    category.backendId || category.key || category.slug
  ), "admin-category")
  const productKeys = createUniqueKeys(shown, (product) => (
    product.backendId || product.productId || product.id || product._id || product.key
  ), "admin-product")
  const activeCount = items.filter((product) => product.isActive === true).length
  const inactiveCount = items.filter((product) => product.isActive === false).length
  const unknownStatusCount = items.length - activeCount - inactiveCount
  function openStatusConfirmation(product, nextIsActive) {
    if (statusSubmittingRef.current) return
    const productId = getProductIdentifier(product)
    if (!productId) {
      showToast("Couldn't update this product. Refresh the catalog and try again.")
      return
    }
    setError("")
    setStatusError("")
    setStatusTarget({ product, productId, nextIsActive })
  }

  function closeStatusConfirmation() {
    if (statusSubmittingRef.current) return
    setStatusTarget(null)
    setStatusError("")
  }

  async function confirmStatusChange() {
    if (!statusTarget || statusSubmittingRef.current) return
    const { productId, nextIsActive } = statusTarget
    statusSubmittingRef.current = true
    setStatusSubmitting(true)
    setStatusError("")
    try {
      let response
      try {
        response = await setProductStatus(productId, nextIsActive)
      } catch (actionError) {
        const message = getAdminUserMessage(actionError)
        if (actionError.status === 404) {
          await load()
          setError(message)
          setStatusTarget(null)
        } else {
          setStatusError(message)
        }
        return
      }

      const [products] = await Promise.all([
        getProducts(),
        useCatalogStore.getState().loadProducts(),
      ])
      const refreshedProducts = sortProductsNewestFirst(products)
      setItems(refreshedProducts)

      let result
      try {
        result = normalizeProductStatusResponse(response, productId)
      } catch {
        setStatusTarget(null)
        setError("The catalog was refreshed, but the status update could not be confirmed. Check the product status before retrying.")
        return
      }
      const refreshedProduct = refreshedProducts.find((item) => getProductIdentifier(item) === result.productId)
      if (!refreshedProduct || typeof refreshedProduct.isActive !== "boolean") {
        setStatusTarget(null)
        setError("The catalog was refreshed, but this product's status is unavailable.")
        return
      }
      if (refreshedProduct.isActive !== result.isActive) {
        setStatusTarget(null)
        setError("The refreshed catalog does not match the status confirmation. Check the product status.")
        return
      }
      setStatusTarget(null)
      showToast(`Product ${refreshedProduct.isActive ? "activated" : "deactivated"}`)
    } catch {
      setStatusTarget(null)
      setError("The status update was received, but the catalog could not be refreshed. Refresh and check the product status.")
    } finally {
      statusSubmittingRef.current = false
      setStatusSubmitting(false)
    }
  }

  function handleProductKeyDown(event, product) {
    if (event.target !== event.currentTarget) return
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      setPreviewProduct(product)
    }
  }

  function showToast(message) {
    if (toastTimerRef.current !== null) clearTimeout(toastTimerRef.current)
    setToast(message)
    toastTimerRef.current = setTimeout(() => {
      setToast("")
      toastTimerRef.current = null
    }, 3500)
  }

  function openDeleteModal(product) {
    const productId = String(product.backendId || "")
    if (!productId || deletingIdsRef.current.has(productId)) return
    setDeleteError("")
    setTargetProduct(product)
  }

  function closeDeleteModal() {
    const productId = String(targetProduct?.backendId || "")
    if (productId && deletingIdsRef.current.has(productId)) return
    setTargetProduct(null)
    setDeleteError("")
  }

  async function confirmDelete() {
    if (!targetProduct) return
    const productId = String(targetProduct.backendId || "")
    if (!productId || deletingIdsRef.current.has(productId)) return
    deletingIdsRef.current.add(productId)
    setDeletingIds((current) => new Set(current).add(productId))
    setError("")
    try {
      await deleteProduct(productId)
      setItems((current) => current.filter((item) => String(item.backendId) !== productId))
      setTargetProduct(null)
      setDeleteError("")
      showToast("Product deleted")
    } catch (deleteError) {
      if (deleteError.status === 404) {
        const refreshed = await load()
        setItems((current) => current.filter((item) => String(item.backendId) !== productId))
        setError(refreshed
          ? "Product not found. The catalog was refreshed."
          : "Product not found. The local row was removed, but the catalog could not be refreshed.")
        setTargetProduct(null)
        setDeleteError("")
        showToast("Product removed from catalog")
      } else {
        setDeleteError(getAdminUserMessage(deleteError))
      }
    } finally {
      deletingIdsRef.current.delete(productId)
      setDeletingIds((current) => {
        const next = new Set(current)
        next.delete(productId)
        return next
      })
    }
  }

  return (
    <div className="space-y-5">
      {toast && (
        <div role="status" aria-live="polite" className="fixed right-4 top-4 z-50 rounded-lg bg-emerald-700 px-4 py-3 text-sm font-semibold text-white shadow-lg">
          {toast}
        </div>
      )}
      {targetProduct && (
        <ConfirmDeleteModal
          product={targetProduct}
          isDeleting={deletingIds.has(String(targetProduct.backendId))}
          error={deleteError}
          onCancel={closeDeleteModal}
          onConfirm={confirmDelete}
        />
      )}
      {statusTarget && (
        <ProductStatusConfirmModal
          product={statusTarget.product}
          nextIsActive={statusTarget.nextIsActive}
          isSubmitting={statusSubmitting}
          error={statusError}
          onCancel={closeStatusConfirmation}
          onConfirm={confirmStatusChange}
        />
      )}
      {previewProduct && (
        <AdminProductPreviewModal
          product={previewProduct}
          categoryLabel={getCategoryLabel(previewProduct, categoryMap)}
          onClose={() => setPreviewProduct(null)}
        />
      )}
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#1456F0]">Catalog</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Catalog &amp; Products</h1>
          <p className="mt-1 text-sm text-slate-500">{activeCount} active products · {inactiveCount} inactive{unknownStatusCount ? ` · ${unknownStatusCount} status unavailable` : ""}</p>
        </div>
        <button type="button" onClick={onAdd} className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#1456F0] px-4 text-sm font-bold text-white hover:bg-blue-700 sm:w-auto">
          <FiPlus aria-hidden /> Post Product
        </button>
      </header>

      {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap gap-2">
          {categoryOptions.map((category, index) => {
            const active = categoryFilter === category.slug
            return (
              <button key={categoryKeys[index]} type="button" aria-pressed={active} onClick={() => setCategoryFilter(category.slug)} className={`min-h-9 rounded-full border px-3 text-xs font-semibold transition ${active ? "border-[#1456F0] bg-[#1456F0] text-white" : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}>
                {category.title}
              </button>
            )
          })}
        </div>
        <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
          {STATUS_FILTERS.map((status) => (
            <button key={status} type="button" aria-pressed={statusFilter === status} onClick={() => setStatusFilter(status)} className={`min-h-8 rounded-md px-2.5 text-xs font-semibold ${statusFilter === status ? "bg-blue-50 text-blue-700" : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"}`}>
              {status}
            </button>
          ))}
        </div>
      </section>

      {loading ? (
        <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">Loading catalog…</p>
      ) : shown.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-5 py-12 text-center">
          <p className="text-sm font-medium text-slate-600">
            {categoryHasNoProducts
              ? "No products in this category."
              : items.length
                ? "No products match these filters."
                : "No products available yet."}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {categoryHasNoProducts && (
              <button type="button" onClick={() => setCategoryFilter("all")} className="min-h-10 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                All categories
              </button>
            )}
            <button type="button" onClick={onAdd} className="min-h-10 rounded-lg bg-[#1456F0] px-4 text-sm font-bold text-white">Post Product</button>
          </div>
        </div>
      ) : (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr><th className="px-4 py-3">Product</th><th className="px-3 py-3">Category</th><th className="px-3 py-3">Price</th><th className="px-3 py-3">Photos</th><th className="px-3 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr>
              </thead>
              <tbody>
                {shown.map((product, index) => (
                  <tr
                    key={productKeys[index]}
                    tabIndex={0}
                    aria-label={`Open ${product.name || "product"} details`}
                    aria-haspopup="dialog"
                    aria-controls="admin-product-preview-dialog"
                    onClick={() => setPreviewProduct(product)}
                    onKeyDown={(event) => handleProductKeyDown(event, product)}
                    className="cursor-pointer border-b border-slate-100 last:border-0 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1456F0]"
                  >
                    <td className="px-4 py-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <ProductImage product={product} className="h-11 w-11" />
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{product.name || "Data not available yet."}</p>
                          {hasNoActiveReturnedVariants(product) && <p className="mt-0.5 text-[11px] text-amber-700">No active variants are listed for this product.</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-slate-600">{getCategoryLabel(product, categoryMap) || "—"}</td>
                    <td className="px-3 py-3 font-semibold tabular-nums">{getProductPrice(product)}</td>
                    <td className="px-3 py-3 text-slate-600">{Math.min(MAX_IMAGES, product.images?.length || (product.image ? 1 : 0))} / {MAX_IMAGES}</td>
                    <td className="px-3 py-3"><ProductState isActive={product.isActive} /></td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button type="button" disabled={statusSubmitting} onClick={(event) => { event.stopPropagation(); openStatusConfirmation(product, product.isActive ? false : true) }} className="min-h-9 rounded-md px-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40">{product.isActive ? "Deactivate" : "Activate"}</button>
                        <button type="button" disabled={!product.backendId || deletingIds.has(String(product.backendId))} onClick={(event) => { event.stopPropagation(); openDeleteModal(product) }} className="min-h-9 rounded-md px-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="divide-y divide-slate-100 lg:hidden">
            {shown.map((product, index) => (
              <article
                key={productKeys[index]}
                tabIndex={0}
                aria-label={`Open ${product.name || "product"} details`}
                aria-haspopup="dialog"
                aria-controls="admin-product-preview-dialog"
                onClick={() => setPreviewProduct(product)}
                onKeyDown={(event) => handleProductKeyDown(event, product)}
                className="flex min-w-0 cursor-pointer gap-3 p-3 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1456F0] sm:p-4"
              >
                <ProductImage product={product} className="h-16 w-16" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="break-words text-sm font-semibold">{product.name || "Data not available yet."}</p>
                    <ProductState isActive={product.isActive} />
                  </div>
                  {hasNoActiveReturnedVariants(product) && <p className="mt-1 text-[11px] text-amber-700">No active variants are listed for this product.</p>}
                  <p className="mt-1 text-xs text-slate-500">{getCategoryLabel(product, categoryMap) || "—"}</p>
                  <p className="mt-1 text-xs font-semibold tabular-nums">{getProductPrice(product)} <span className="font-normal text-slate-500">· {Math.min(MAX_IMAGES, product.images?.length || (product.image ? 1 : 0))} / {MAX_IMAGES} photos</span></p>
                  <div className="mt-2 flex flex-wrap gap-3">
                    <button type="button" disabled={statusSubmitting} onClick={(event) => { event.stopPropagation(); openStatusConfirmation(product, product.isActive ? false : true) }} className="text-xs font-semibold text-slate-600 disabled:cursor-not-allowed disabled:opacity-40">{product.isActive ? "Deactivate" : "Activate"}</button>
                    <button type="button" disabled={!product.backendId || deletingIds.has(String(product.backendId))} onClick={(event) => { event.stopPropagation(); openDeleteModal(product) }} className="text-xs font-semibold text-rose-600 disabled:cursor-not-allowed disabled:opacity-50">Delete</button>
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
