import { useEffect, useRef } from "react"
import { createPortal } from "react-dom"
import { FiAlertTriangle, FiCheckCircle, FiX } from "react-icons/fi"

export default function ProductStatusConfirmModal({
  product,
  nextIsActive,
  isSubmitting = false,
  error = "",
  onCancel,
  onConfirm,
}) {
  const cancelButtonRef = useRef(null)
  const onCancelRef = useRef(onCancel)
  const isSubmittingRef = useRef(isSubmitting)
  onCancelRef.current = onCancel
  isSubmittingRef.current = isSubmitting

  useEffect(() => {
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    cancelButtonRef.current?.focus()

    function handleKeyDown(event) {
      if (event.key === "Escape" && !isSubmittingRef.current) {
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

  const action = nextIsActive ? "Activate" : "Deactivate"
  const description = nextIsActive
    ? "This product will become visible on the live storefront, provided it has at least one active variant."
    : "This hides the product from the live storefront until reactivated. It will not delete the product, its variants, or its images."

  return createPortal(
    <div
      className="admin-font fixed inset-0 z-[10000] grid place-items-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) onCancel()
      }}
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="product-status-title"
        aria-describedby="product-status-description"
        aria-busy={isSubmitting}
        className="w-full max-w-md rounded-xl border p-5 shadow-2xl sm:p-6"
        style={{ backgroundColor: "var(--surface)", borderColor: "var(--line)", color: "var(--text)" }}
      >
        <div className="flex items-start gap-3">
          <span
            className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${nextIsActive ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300" : "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"}`}
            aria-hidden="true"
          >
            {nextIsActive ? <FiCheckCircle /> : <FiAlertTriangle />}
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="product-status-title" className="text-lg font-bold">
              {action} {product.name || "product"}?
            </h2>
            <p id="product-status-description" className="mt-1 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
              {description}
            </p>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onCancel}
            aria-label="Close status confirmation"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-slate-800"
            style={{ borderColor: "var(--line)" }}
          >
            <FiX aria-hidden />
          </button>
        </div>

        {error && <p role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300">{error}</p>}

        <div className="mt-5 flex justify-end gap-2">
          <button
            ref={cancelButtonRef}
            type="button"
            disabled={isSubmitting}
            onClick={onCancel}
            className="min-h-10 rounded-lg border px-4 text-sm font-semibold transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-slate-800"
            style={{ borderColor: "var(--line)", color: "var(--text)" }}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onConfirm}
            className={`min-h-10 rounded-lg px-4 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60 ${nextIsActive ? "bg-emerald-600 hover:bg-emerald-700" : "bg-rose-600 hover:bg-rose-700"}`}
          >
            {isSubmitting ? (nextIsActive ? "Activating…" : "Deactivating…") : action}
          </button>
        </div>
      </section>
    </div>,
    document.body,
  )
}
