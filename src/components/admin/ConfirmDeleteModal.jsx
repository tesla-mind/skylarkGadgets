import { useEffect, useRef } from "react"
import { createPortal } from "react-dom"
import { FiAlertTriangle } from "react-icons/fi"

export default function ConfirmDeleteModal({
  product,
  isDeleting = false,
  error = "",
  onCancel,
  onConfirm,
}) {
  const cancelButtonRef = useRef(null)
  const dialogRef = useRef(null)
  const onCancelRef = useRef(onCancel)
  const isDeletingRef = useRef(isDeleting)
  const productId = product.backendId ?? product.productId ?? product.id ?? product._id
  const skus = Array.isArray(product.variants)
    ? product.variants.map((variant) => variant?.sku).filter(Boolean)
    : product.sku
      ? [product.sku]
      : []

  onCancelRef.current = onCancel
  isDeletingRef.current = isDeleting

  useEffect(() => {
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    cancelButtonRef.current?.focus()

    function handleKeyDown(event) {
    if (event.key === "Escape" && !isDeletingRef.current) {
        event.preventDefault()
      onCancelRef.current()
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener("keydown", handleKeyDown)
      if (previousFocus?.isConnected) previousFocus.focus()
    }
  }, [])

  useEffect(() => {
    if (isDeleting) dialogRef.current?.focus()
  }, [isDeleting])

  return createPortal(
    <div
      className="admin-font fixed inset-0 z-[10000] grid place-items-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={(event) => {
        if (event.target === event.currentTarget && !isDeleting) onCancel()
      }}
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-delete-title"
        aria-describedby="confirm-delete-description"
        aria-busy={isDeleting}
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
            <FiAlertTriangle aria-hidden className="text-lg" />
          </span>
          <div className="min-w-0">
            <h2 id="confirm-delete-title" className="text-lg font-bold">Delete product?</h2>
            <p id="confirm-delete-description" className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              This permanently deletes the product and cannot be undone.
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-lg bg-slate-50 p-3 dark:bg-slate-800">
          <p className="break-words text-sm font-semibold">{product.name || "Unnamed product"}</p>
          {skus.length > 0 && <p className="mt-1 break-words text-xs text-slate-500 dark:text-slate-400">SKU: {skus.join(", ")}</p>}
          {productId != null && <p className="mt-1 break-words text-xs text-slate-500 dark:text-slate-400">Product ID: {productId}</p>}
        </div>

        {error && <p role="alert" className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300">{error}</p>}

        <div className="mt-5 flex justify-end gap-2">
          <button
            ref={cancelButtonRef}
            type="button"
            disabled={isDeleting}
            onClick={onCancel}
            className="min-h-10 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={onConfirm}
            className="min-h-10 rounded-lg bg-rose-600 px-4 text-sm font-bold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDeleting ? "Deleting…" : "Delete"}
          </button>
        </div>
      </section>
    </div>,
    document.body,
  )
}
