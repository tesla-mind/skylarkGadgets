import { useEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { FiImage, FiX } from "react-icons/fi"
import { formatNaira } from "../../utils/admin/constants.js"
import { hasNoActiveReturnedVariants } from "../../utils/admin/productDisplay.js"

function getImages(product) {
  const rawImages = Array.isArray(product.images)
    ? product.images
    : Array.isArray(product.imageGallery)
      ? product.imageGallery
      : []
  const images = rawImages.map((image, index) => {
    if (typeof image === "string") {
      return { url: image, isPrimary: index === 0, sortOrder: index }
    }
    if (!image || typeof image !== "object") return null
    return {
      url: image.url || image.secureUrl || image.secure_url || image.imageUrl || "",
      isPrimary: Boolean(image.isPrimary ?? image.is_primary),
      sortOrder: image.sortOrder ?? image.sort_order ?? index,
    }
  }).filter((image) => image?.url)

  images.sort((left, right) => Number(right.isPrimary) - Number(left.isPrimary)
    || Number(left.sortOrder) - Number(right.sortOrder))
  const fallback = product.imageUrl || product.image
  if (!images.length && typeof fallback === "string" && fallback) {
    images.push({ url: fallback, isPrimary: true, sortOrder: 0 })
  }
  return images.slice(0, 4)
}

function formatAttributes(attributes) {
  if (Array.isArray(attributes)) {
    return attributes.map((attribute) => {
      const name = attribute?.attribute?.name || attribute?.name || attribute?.attributeName || attribute?.key
      const value = attribute?.value
        ?? attribute?.customValue
        ?? attribute?.option?.value
        ?? attribute?.option?.name
        ?? attribute?.optionValue
      const displayValue = value && typeof value === "object"
        ? value.name || value.value || value.label || ""
        : value
      return displayValue == null || displayValue === ""
        ? ""
        : `${name ? `${name}: ` : ""}${displayValue}`
    }).filter(Boolean)
  }
  if (attributes && typeof attributes === "object") {
    return Object.entries(attributes).map(([name, value]) => {
      const displayValue = value && typeof value === "object"
        ? value.name || value.value || value.label || ""
        : value
      return displayValue == null || displayValue === "" ? "" : `${name}: ${displayValue}`
    }).filter(Boolean)
  }
  return []
}

export default function AdminProductPreviewModal({ product, categoryLabel, onClose }) {
  const closeButtonRef = useRef(null)
  const onCloseRef = useRef(onClose)
  const [selectedImage, setSelectedImage] = useState(0)
  const images = useMemo(() => getImages(product), [product])
  const variants = Array.isArray(product.variants) ? product.variants : []
  const brandName = typeof product.brand === "object"
    ? product.brand?.name || product.brand?.title || ""
    : product.brand || ""
  onCloseRef.current = onClose

  useEffect(() => {
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    closeButtonRef.current?.focus()

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault()
        onCloseRef.current()
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener("keydown", handleKeyDown)
      if (previousFocus?.isConnected) previousFocus.focus()
    }
  }, [])

  return createPortal(
    <div
      className="admin-font fixed inset-0 z-[9999] grid place-items-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        id="admin-product-preview-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-product-preview-title"
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border shadow-2xl"
        style={{ backgroundColor: "var(--surface)", borderColor: "var(--line)", color: "var(--text)" }}
      >
        <header className="flex shrink-0 items-start justify-between gap-4 border-b px-5 py-4 sm:px-7" style={{ borderColor: "var(--line)" }}>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.12em]" style={{ color: "var(--muted)" }}>Product preview</p>
            <h2 id="admin-product-preview-title" className="mt-1 truncate text-xl font-bold sm:text-2xl">
              {product.name || "Product"}
            </h2>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${product.isActive === true ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300" : product.isActive === false ? "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300" : "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300"}`}>
              {product.isActive === true ? "Active" : product.isActive === false ? "Inactive" : "Status unavailable"}
            </span>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close product preview"
              className="grid h-9 w-9 place-items-center rounded-lg border transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-slate-800"
              style={{ borderColor: "var(--line)" }}
            >
              <FiX aria-hidden />
            </button>
          </div>
        </header>

        <div className="grid min-h-0 gap-6 overflow-y-auto p-5 sm:p-7 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <div className="min-w-0">
            <div className="grid min-h-64 place-items-center overflow-hidden rounded-xl border p-5 sm:min-h-[380px]" style={{ backgroundColor: "var(--surface-2)", borderColor: "var(--line)" }}>
              {images[selectedImage]
                ? <img src={images[selectedImage].url} alt={`${product.name || "Product"} photo ${selectedImage + 1}`} className="max-h-[380px] w-full object-contain" />
                : <div className="flex flex-col items-center gap-2 text-sm" style={{ color: "var(--muted)" }}><FiImage aria-hidden className="text-3xl" /><span>No product photos available</span></div>}
            </div>
            {images.length > 1 && (
              <div className="mt-3 flex flex-wrap gap-2" aria-label="Product photos">
                {images.map((image, index) => (
                  <button
                    key={`${image.url}-${index}`}
                    type="button"
                    aria-label={`Show product photo ${index + 1}`}
                    aria-pressed={selectedImage === index}
                    onClick={() => setSelectedImage(index)}
                    className={`h-16 w-16 overflow-hidden rounded-lg border p-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${selectedImage === index ? "border-blue-500 ring-2 ring-blue-500/20" : ""}`}
                    style={{ borderColor: selectedImage === index ? undefined : "var(--line)", backgroundColor: "var(--surface)" }}
                  >
                    <img src={image.url} alt="" className="h-full w-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="min-w-0 space-y-5">
            <div>
              {(brandName || categoryLabel) && (
                <p className="text-sm font-medium" style={{ color: "var(--muted)" }}>
                  {[brandName, categoryLabel].filter(Boolean).join(" · ")}
                </p>
              )}
              {product.description && <p className="mt-3 whitespace-pre-line text-sm leading-relaxed">{product.description}</p>}
            </div>

            {hasNoActiveReturnedVariants(product) && <p className="text-xs leading-relaxed text-amber-700 dark:text-amber-300">No active variants are listed for this product.</p>}

            {variants.length > 0 ? (
              <section>
                <h3 className="text-sm font-bold">Variants</h3>
                <ul className="mt-2 space-y-2">
                  {variants.map((variant, index) => {
                    const attributes = formatAttributes(variant?.attributes)
                    return (
                      <li key={`${variant?.sku || "variant"}-${index}`} className="rounded-xl border p-3" style={{ borderColor: "var(--line)", backgroundColor: "var(--surface-2)" }}>
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-sm font-semibold">Variant {index + 1}</span>
                          <span className="text-sm font-bold tabular-nums">{formatNaira(variant?.price)}</span>
                        </div>
                        {attributes.length > 0 && <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--muted)" }}>{attributes.join(" · ")}</p>}
                      </li>
                    )
                  })}
                </ul>
              </section>
            ) : product.price != null ? (
              <p className="text-lg font-bold tabular-nums">{formatNaira(product.price)}</p>
            ) : null}
          </div>
        </div>
      </section>
    </div>,
    document.body,
  )
}
