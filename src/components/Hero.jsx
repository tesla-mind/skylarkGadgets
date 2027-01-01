import { useEffect, useMemo, useRef, useState } from "react"
import { formatNaira } from "../data/catalog.js"
import { Link } from "./common/StorefrontLink.jsx"
import { useCart } from "../hooks/useCart.js"
import { ProductArtwork } from "./products/ProductArtwork.jsx"
import { useCatalogStore } from "../store/useCatalogStore.js"
import { createUniqueKeys } from "../utils/uniqueKeys.js"
import { normalizeCategory } from "../utils/storefront/categories.js"
import { buildWhatsAppInquiryUrl } from "../utils/storefront/whatsapp.js"

const ANIMATION_DURATION = 9000
const CAMERA_START = { x: -500, y: -281.25, width: 2600, height: 1462.5 }
const CAMERA_INTERIOR = { x: 365, y: 280, width: 870, height: 489.375 }

const SHELVES = [
  { id: "flagship", label: "Flagship", title: "The flagship shelf.", categories: ["phones", "laptops", "gaming-consoles", "audio"] },
  { id: "games", label: "Games", title: "The games aisle.", categories: ["gaming-consoles", "audio"] },
  { id: "creator", label: "Creator", title: "Creator corner.", categories: ["cameras", "audio", "laptops"] },
  { id: "daily", label: "Daily", title: "Good things, daily.", categories: ["wearables", "accessories", "audio"] },
]

const INITIAL_PHASE = {
  showSettledUI: false,
  showShowcasePanel: false,
}

function clamp(value, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value))
}

function range(progress, start, end) {
  return clamp((progress - start) / Math.max(end - start, Number.EPSILON))
}

function smoothstep(value) {
  const progress = clamp(value)
  return progress * progress * (3 - 2 * progress)
}

function getCameraViewBox(progress) {
  return Object.keys(CAMERA_START)
    .map((key) => CAMERA_START[key] + (CAMERA_INTERIOR[key] - CAMERA_START[key]) * progress)
    .join(" ")
}

function getShelfProducts(categorySlugs, catalogProducts) {
  const availableProducts = Array.isArray(catalogProducts) ? catalogProducts : []
  const groups = categorySlugs.map((category) => availableProducts.filter((product) => {
    if (product.isActive === false) return false
    const productCategory = typeof product.category === "object"
      ? product.category?.slug || product.category?.name || product.category?.title
      : product.category || product.categoryTitle
    return normalizeCategory(productCategory) === normalizeCategory(category)
  }))
  const selectedProducts = []
  const seenIds = new Set()
  const groupLength = Math.max(0, ...groups.map((group) => group.length))

  for (let index = 0; index < groupLength && selectedProducts.length < 4; index += 1) {
    groups.forEach((group) => {
      const product = group[index]
      const productId = product?.productId ?? product?.id ?? product?._id ?? product?.slug
      if (product && productId != null && !seenIds.has(String(productId)) && selectedProducts.length < 4) {
        seenIds.add(String(productId))
        selectedProducts.push(product)
      }
    })
  }

  return selectedProducts
}

function getProductPrice(product) {
  const price = product.price ?? product.variants?.find((variant) => variant?.price != null)?.price
  if (price === "" || price === null || price === undefined) return null
  const amount = Number(price)
  return Number.isFinite(amount) && amount > 0 ? amount : null
}

function priceInquiryUrl(product) {
  const condition = String(product.condition || "").trim()
  const conditionText = condition ? ` Condition: ${condition}.` : ""
  return buildWhatsAppInquiryUrl(
    `Hi SkyLarksPlace, I'd like to ask for the price of ${product.name}.${conditionText}`,
  )
}

function StorefrontScene({ svgRef }) {
  return (
    <svg
      ref={svgRef}
      id="storefront-camera"
      viewBox="-500 -281.25 2600 1462.5"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
    >
      <defs>
        <linearGradient id="store-exterior-sky" x1="0" y1="0" x2="1" y2="0.8">
          <stop stopColor="#687585" />
          <stop offset="0.58" stopColor="#39485A" />
          <stop offset="1" stopColor="#101D33" />
        </linearGradient>
        <linearGradient id="store-exterior-floor" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#A9B2BC" />
          <stop offset="0.48" stopColor="#778493" />
          <stop offset="1" stopColor="#101D33" />
        </linearGradient>
        <linearGradient id="store-glass" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#A9B6C8" stopOpacity="0.12" />
          <stop offset="1" stopColor="#132237" stopOpacity="0.18" />
        </linearGradient>
        <linearGradient id="showroom-floor" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#697783" />
          <stop offset="1" stopColor="#263849" />
        </linearGradient>
        <linearGradient id="showroom-ceiling" x1="0" y1="0" x2="0.5" y2="1">
          <stop stopColor="#7F8B95" />
          <stop offset="1" stopColor="#4C5B68" />
        </linearGradient>
        <linearGradient id="showroom-back-wall" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#73808A" />
          <stop offset="1" stopColor="#56636E" />
        </linearGradient>
        <g id="shelf-phone" stroke="#263849" strokeWidth="0.8">
          <rect width="14" height="20" rx="2.5" fill="#718FA4" />
          <rect x="2" y="2" width="10" height="15" rx="1" fill="#91AFC3" stroke="none" />
        </g>
        <g id="shelf-tablet" stroke="#806746" strokeWidth="0.8">
          <rect width="22" height="18" rx="2.5" fill="#D49A57" />
          <rect x="2" y="2" width="18" height="13" rx="1" fill="#B18A52" stroke="none" />
        </g>
        <g id="shelf-laptop" stroke="#718094" strokeWidth="0.8">
          <rect width="20" height="15" rx="1.5" fill="#D1D1C9" />
          <rect x="-3" y="15" width="26" height="2" rx="0.5" fill="#8C9AA8" />
        </g>
        <g id="display-rack">
          <rect x="2" y="1" width="150" height="157" fill="#101D33" fillOpacity="0.48" stroke="#536477" strokeWidth="2" />
          <path d="M7 1H9V157H7ZM145 1H147V157H145Z" fill="#536477" />
          <path d="M3 28H151L154 32H1ZM3 60H151L154 64H1ZM3 92H151L154 96H1Z" fill="#27384B" stroke="#8C9AA8" strokeWidth="1.5" />
          <path d="M4 32H151M4 64H151M4 96H151" stroke="#D49A57" strokeOpacity="0.48" strokeWidth="1.2" />
          <g id="shelf-device-icons">
            <use href="#shelf-phone" transform="translate(22 8)" />
            <use href="#shelf-tablet" transform="translate(64 10)" />
            <use href="#shelf-laptop" transform="translate(112 11)" />
            <use href="#shelf-phone" transform="translate(22 40)" />
            <use href="#shelf-tablet" transform="translate(64 42)" />
            <use href="#shelf-laptop" transform="translate(112 43)" />
            <use href="#shelf-phone" transform="translate(22 72)" />
            <use href="#shelf-tablet" transform="translate(64 74)" />
            <use href="#shelf-laptop" transform="translate(112 75)" />
          </g>
          <path d="M1 158H154" stroke="#718094" strokeWidth="2" />
        </g>
        <clipPath id="showroom-interior-bounds">
          <rect x="300" y="190" width="1000" height="620" />
        </clipPath>
      </defs>

      <g id="store-exterior-backdrop">
        <rect x="-600" y="-350" width="2800" height="1600" fill="url(#store-exterior-sky)" />
        <rect x="-600" y="610" width="2800" height="640" fill="url(#store-exterior-floor)" />
        <path d="M-600 610H2200" stroke="#D3D9DF" strokeOpacity="0.42" strokeWidth="3" />
      </g>

      <g clipPath="url(#showroom-interior-bounds)">
        <g id="showroom-interior" style={{ opacity: 1 }}>
          <rect x="300" y="190" width="1000" height="620" fill="#17263A" />
          <path d="M370 276H1230L930 426H670Z" fill="url(#showroom-ceiling)" />
          <path d="M370 276L670 426V516L370 610Z" fill="#0B1526" />
          <path d="M1230 276L930 426V516L1230 610Z" fill="#0B1526" />
          <path d="M670 426H930V516H670Z" fill="url(#showroom-back-wall)" />
          <path d="M300 780H1300L930 516H670Z" fill="url(#showroom-floor)" />

          <g id="showroom-displays">
            <g id="left-wall-racks">
              <use href="#display-rack" transform="translate(490 480) scale(1.05)" />
            </g>
            <g id="right-wall-racks" transform="translate(1600 0) scale(-1 1)">
              <use href="#display-rack" transform="translate(490 480) scale(1.05)" />
            </g>
            <g id="center-display-island">
              <path d="M690 520H910L946 548H654Z" fill="#31465A" stroke="#F5C518" strokeOpacity="0.72" strokeWidth="3" />
              <path d="M654 548H946L925 608H675Z" fill="#101D33" stroke="#526174" strokeWidth="3" />
              <path d="M678 560H922M800 560V606" stroke="#34485D" strokeWidth="3" />
              <g id="center-table-devices">
                <use href="#shelf-phone" transform="translate(748 522) scale(1.1)" />
                <use href="#shelf-tablet" transform="translate(778 524.2) scale(1.1)" />
                <use href="#shelf-laptop" transform="translate(836 525.3) scale(1.1)" />
              </g>
            </g>
          </g>

          <g id="showroom-ceiling-lights" fill="none" stroke="#F5C518" strokeLinecap="round">
            <g strokeOpacity="0.18" strokeWidth="16">
              <path d="M425 302L660 412" />
              <path d="M1175 302L940 412" />
              <path d="M742 402H858" />
            </g>
            <g strokeOpacity="0.92" strokeWidth="5">
              <path d="M425 302L660 412" />
              <path d="M1175 302L940 412" />
              <path d="M742 402H858" />
            </g>
          </g>
        </g>
      </g>

      <g id="facade-group">
        <g id="exterior-overhead-lights" fill="none" stroke="#F5C518" strokeLinecap="round">
          <path d="M352 138H1248" strokeOpacity="0.22" strokeWidth="14" />
          <path d="M352 138H1248" strokeOpacity="0.96" strokeWidth="4" />
        </g>
        <g id="outer-pillars">
          <rect x="280" y="145" width="1040" height="108" fill="#132135" />
          <path d="M280 145L214 180V695H280ZM1320 145L1386 180V695H1320Z" fill="#0B1526" />
          <rect x="280" y="145" width="82" height="550" fill="#0B1526" />
          <rect x="1238" y="145" width="82" height="550" fill="#0B1526" />
          <rect x="352" y="252" width="896" height="24" fill="#202F42" />
        </g>

        <g id="side-windows">
          <rect x="370" y="292" width="266" height="326" fill="url(#store-glass)" stroke="#526174" strokeWidth="5" />
          <rect x="964" y="292" width="266" height="326" fill="url(#store-glass)" stroke="#526174" strokeWidth="5" />
          <path d="M503 294V616M1097 294V616" stroke="#738295" strokeOpacity="0.28" strokeWidth="4" />
        </g>

        <g id="fascia-sign">
          <rect x="330" y="154" width="940" height="102" rx="10" fill="#0B1526" stroke="#F5C518" strokeWidth="4" />
          <text x="800" y="221" textAnchor="middle" fill="#F5C518" fontSize="48" fontFamily="Arial" fontWeight="700" letterSpacing="1">SkyLarksPlace</text>
        </g>

        <g id="door-left" style={{ transformBox: "fill-box", transformOrigin: "center" }}>
          <rect x="640" y="278" width="160" height="418" fill="url(#store-glass)" stroke="#8190A0" strokeOpacity="0.78" strokeWidth="8" />
          <path d="M660 298V676M780 298V676" stroke="#BAC4CE" strokeOpacity="0.34" strokeWidth="3" />
          <circle cx="779" cy="500" r="6" fill="#D6DCE2" />
        </g>
        <g id="door-right" style={{ transformBox: "fill-box", transformOrigin: "center" }}>
          <rect x="800" y="278" width="160" height="418" fill="url(#store-glass)" stroke="#8190A0" strokeOpacity="0.78" strokeWidth="8" />
          <path d="M820 298V676M940 298V676" stroke="#BAC4CE" strokeOpacity="0.34" strokeWidth="3" />
          <circle cx="821" cy="500" r="6" fill="#D6DCE2" />
        </g>
      </g>
    </svg>
  )
}

function ShowcasePanel({
  activeShelf,
  addItem,
  isInteractive,
  panelRef,
  productsByShelf,
  categories,
  onSelectShelf,
}) {
  const shelf = SHELVES.find((item) => item.id === activeShelf) || SHELVES[0]
  const products = productsByShelf[shelf.id] || []
  const productKeys = createUniqueKeys(products, (product) => (
    product.productId ?? product.id ?? product._id ?? product.slug
  ), "hero-product")

  return (
    <div
      ref={panelRef}
      role="region"
      aria-label="Curated product shelf"
      aria-hidden={!isInteractive}
      inert={!isInteractive || undefined}
      className={`w-full max-w-[900px] overflow-hidden rounded-2xl border border-white/15 bg-[#0B1526] p-3.5 shadow-[0_18px_50px_rgba(0,0,0,0.45)] backdrop-blur-md sm:p-4 ${isInteractive ? "pointer-events-auto" : "pointer-events-none"}`}
      style={{ opacity: 0, transform: "translateY(16px)", willChange: "transform, opacity" }}
    >
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#F5C518]">
            Curated shelf · {shelf.label}
          </p>
          <h3 className="mt-1 text-base font-semibold leading-tight text-white sm:text-lg">{shelf.title}</h3>
        </div>
        <Link to="/shop" className="mb-0.5 whitespace-nowrap text-[10px] font-semibold text-[#F5C518] hover:text-white">
          Shop all →
        </Link>
      </div>

      <div className="my-2.5 grid grid-cols-4 gap-1" role="group" aria-label="Choose a product shelf">
        {SHELVES.map((item) => {
          const isActive = item.id === shelf.id
          return (
            <button
              key={item.id}
              type="button"
              aria-label={item.title}
              aria-pressed={isActive}
              disabled={!isInteractive}
              onClick={() => onSelectShelf(item.id)}
              className={`whitespace-nowrap rounded-none border px-2 py-1 text-center text-[10px] font-semibold uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5C518] ${
                isActive
                  ? "border-[#F5C518] bg-[#F5C518] text-[#0B1526]"
                  : "border-white/15 text-[var(--brand-muted)] hover:border-white/40 hover:text-white"
              }`}
            >
              {item.label}
            </button>
          )
        })}
      </div>

      {products.length > 0 ? (
        <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">
          {products.map((product, index) => {
            const productId = product.productId ?? product.id ?? product._id ?? product.slug
            const productUrl = productId == null || String(productId).trim() === ""
              ? "/shop"
              : `/product/${encodeURIComponent(productId)}`
            const categoryValue = typeof product.category === "object"
              ? product.category?.slug || product.category?.name || product.category?.title
              : product.category || product.categoryTitle
            const categoryTitle = product.categoryTitle
              || categories.find((category) => (
                normalizeCategory(category.slug || category.name || category.title)
                === normalizeCategory(categoryValue)
              ))?.title
              || categoryValue
              || ""
            const brandName = typeof product.brand === "object"
              ? product.brand?.name || product.brand?.title || ""
              : product.brand || ""
            const metadata = [brandName, categoryTitle].filter(Boolean).join(" · ")
            const price = getProductPrice(product)
            const priceLabel = price == null ? "Ask for price on WhatsApp" : formatNaira(price)

            return (
              <article
                key={productKeys[index]}
                className="group relative flex min-w-0 flex-col overflow-hidden rounded-xl border border-white/10 bg-[#101D33] transition-colors hover:border-[#F5C518]"
              >
                <Link
                  to={productUrl}
                  aria-label={`${product.name}, ${priceLabel}`}
                  className={`flex min-w-0 flex-1 items-center gap-2 p-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5C518] xl:flex-col xl:items-stretch xl:gap-1 xl:p-2 ${price == null ? "pr-2" : "pr-9 xl:pb-10 xl:pr-2"}`}
                >
                  <span className="relative aspect-square h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-white/5 sm:h-12 sm:w-12 xl:aspect-[3/2] xl:h-auto xl:w-full">
                    <ProductArtwork
                      product={product}
                      imageClassName="h-full w-full object-contain p-1"
                      loading="eager"
                    />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-[9px] uppercase tracking-wide text-white/60">{metadata}</span>
                    <span className="line-clamp-2 text-[10px] font-semibold leading-tight text-white sm:text-[11px]">{product.name}</span>
                    {price != null && <span className="mt-0.5 truncate text-[10px] font-semibold tabular-nums text-[#F5C518] sm:text-[11px]">{formatNaira(price)}</span>}
                  </span>
                </Link>
                {price != null ? (
                  <button
                    type="button"
                    onClick={() => addItem(product)}
                    disabled={!isInteractive}
                    aria-label={`Add ${product.name} to bag`}
                    className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full bg-[#F5C518] text-base font-semibold leading-none text-[#0B1526] transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed xl:bottom-2 xl:top-auto xl:translate-y-0"
                  >
                    +
                  </button>
                ) : (
                  <a
                    href={priceInquiryUrl(product)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mx-2 mb-2 inline-flex w-[calc(100%-1rem)] items-center justify-center rounded-md bg-[#F5C518] px-2 py-1.5 text-center text-[9px] font-semibold leading-tight text-[#0B1526] hover:bg-[#FFD33D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white xl:text-[10px]"
                  >
                    Ask for price on WhatsApp
                  </a>
                )}
              </article>
            )
          })}
        </div>
      ) : (
        <p className="py-3 text-xs text-[var(--brand-muted)]">No products in this collection yet.</p>
      )}
    </div>
  )
}

export default function Hero() {
  const { addItem } = useCart()
  const { products: catalogProducts, categories } = useCatalogStore()
  const [phase, setPhase] = useState(INITIAL_PHASE)
  const [activeShelf, setActiveShelf] = useState("flagship")
  const phaseRef = useRef(INITIAL_PHASE)
  const svgRef = useRef(null)
  const introCopyRef = useRef(null)
  const settledCopyRef = useRef(null)
  const panelRef = useRef(null)

  const productsByShelf = useMemo(() => Object.fromEntries(
    SHELVES.map((shelf) => [shelf.id, getShelfProducts(shelf.categories, catalogProducts)]),
  ), [catalogProducts])

  const selectShelf = (id) => setActiveShelf(id)

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return undefined

    const layer = (id) => svg.querySelector(`#${id}`)
    const sideWindows = layer("side-windows")
    const doors = [layer("door-left"), layer("door-right")]
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
    let rafId = 0
    let startTime = null
    let disposed = false

    const commitPhase = (next) => {
      const previous = phaseRef.current
      if (
        previous.showSettledUI === next.showSettledUI
        && previous.showShowcasePanel === next.showShowcasePanel
      ) return
      phaseRef.current = next
      setPhase(next)
    }

    const applyFrame = (value) => {
      const progress = clamp(value)
      const elapsed = progress * ANIMATION_DURATION

      const reducedMotion = reducedMotionQuery.matches
      const cameraProgress = reducedMotion ? 1 : smoothstep(range(elapsed, 700, 8200))
      const doorOpening = reducedMotion ? 1 : smoothstep(range(elapsed, 2800, 4000))
      const entranceOpacity = reducedMotion ? 0 : 1 - smoothstep(range(elapsed, 4700, 6000))
      const introFade = reducedMotion ? 0 : smoothstep(range(elapsed, 7600, 8400))
      const settledFade = reducedMotion ? 0 : smoothstep(range(elapsed, 8000, 8900))
      const panelFade = reducedMotion ? 0 : smoothstep(range(elapsed, 7800, 8900))

      svg.setAttribute("viewBox", getCameraViewBox(cameraProgress))
      if (sideWindows) sideWindows.style.opacity = String(entranceOpacity)
      doors[0]?.style.setProperty("transform", `translateX(${-doorOpening * 115}%)`)
      doors[1]?.style.setProperty("transform", `translateX(${doorOpening * 115}%)`)
      doors.forEach((door) => {
        if (door) door.style.opacity = String(entranceOpacity)
      })

      if (introCopyRef.current) {
        introCopyRef.current.style.opacity = String(1 - introFade)
        introCopyRef.current.style.transform = `translateY(calc(-50% - ${12 * introFade}px))`
      }
      if (settledCopyRef.current) {
        settledCopyRef.current.style.opacity = String(settledFade)
        settledCopyRef.current.style.transform = `translateY(${12 * (1 - settledFade)}px)`
      }
      if (panelRef.current) {
        panelRef.current.style.opacity = String(panelFade)
        panelRef.current.style.transform = `translateY(${16 * (1 - panelFade)}px)`
        panelRef.current.style.pointerEvents = !reducedMotion && elapsed >= 8900 ? "auto" : "none"
      }

      commitPhase({
        showSettledUI: !reducedMotion && elapsed >= 8000,
        showShowcasePanel: !reducedMotion && elapsed >= 7800,
      })
    }

    const cancelFrame = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      }
    }

    const finishAnimation = () => {
      cancelFrame()
      startTime = null
      applyFrame(1)
    }

    const tick = (timestamp) => {
      if (disposed) return
      rafId = 0
      if (startTime === null) startTime = timestamp
      const progress = clamp((timestamp - startTime) / ANIMATION_DURATION)
      applyFrame(progress)
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick)
      } else {
        startTime = null
      }
    }

    const startAnimation = () => {
      if (disposed) return
      cancelFrame()
      startTime = null
      if (reducedMotionQuery.matches) {
        finishAnimation()
        return
      }
      applyFrame(0)
      rafId = window.requestAnimationFrame(tick)
    }

    const handleReducedMotionChange = (event) => {
      if (event.matches) finishAnimation()
    }

    reducedMotionQuery.addEventListener("change", handleReducedMotionChange)

    if (reducedMotionQuery.matches) finishAnimation()
    else startAnimation()

    return () => {
      disposed = true
      cancelFrame()
      reducedMotionQuery.removeEventListener("change", handleReducedMotionChange)
    }
  }, [])

  return (
    <section className="relative h-[85vh] min-h-[620px] max-h-[840px] w-full overflow-hidden bg-[#0B1526] text-white supports-[height:100svh]:h-[85svh]">
      <div aria-hidden="true" className="pointer-events-none select-none absolute inset-0 z-0 overflow-hidden">
        <StorefrontScene svgRef={svgRef} />
      </div>

      <div
        id="left-readability-scrim"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-r from-[#0B1526]/95 via-[#0B1526]/75 to-transparent max-lg:from-[#0B1526]/90 max-lg:via-[#0B1526]/65 max-lg:to-[#0B1526]/30"
      />

      <div className="relative z-20 mx-auto flex h-full w-full max-w-[1680px] items-center px-5 pb-16 pt-10 sm:px-8 sm:pb-20 sm:pt-12 lg:px-10 xl:px-12">
        <div
          ref={introCopyRef}
          aria-hidden={phase.showSettledUI}
          inert={phase.showSettledUI || undefined}
          className="pointer-events-none absolute inset-x-5 top-1/2 max-w-lg -translate-y-1/2 text-center sm:inset-x-8 lg:inset-x-10 lg:text-left xl:inset-x-12"
          style={{ opacity: 1, transform: "translateY(-50%)", willChange: "transform, opacity" }}
        >
          <p className="flex items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--amber)] lg:justify-start">
            <span className="h-2 w-2 rounded-full bg-[var(--amber)]" />
            A DIFFERENT KIND OF TECH STORE
          </p>
          <h1 className="mt-5 text-4xl font-semibold leading-[0.98] tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl">
            Come on in.<br /><span className="text-[#F5C518]">Your next<br />favourite is inside.</span>
          </h1>
          <p className="mt-6 text-sm font-normal leading-relaxed text-white/90 sm:text-base">
            Thoughtful tech. Hands-on discovery.<br />The good stuff, all in one place.
          </p>
        </div>

        <div className="flex w-full flex-col items-center justify-between gap-6 lg:flex-row lg:gap-10 xl:gap-16">
          <div
            ref={settledCopyRef}
            aria-hidden={!phase.showSettledUI}
            inert={!phase.showSettledUI || undefined}
            className={`w-full max-w-md text-center lg:w-[44%] lg:max-w-[460px] lg:shrink-0 lg:text-left ${phase.showSettledUI ? "pointer-events-auto" : "pointer-events-none"}`}
            style={{ opacity: 0, transform: "translateY(12px)", willChange: "transform, opacity" }}
          >
            <p className="flex items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--amber)] lg:justify-start">
              <span className="h-2 w-2 rounded-full bg-[var(--amber)]" />
              WELCOME TO SKYLARKSPLACE
            </p>
            <h2 className="mt-5 text-4xl font-bold leading-[0.98] tracking-tight sm:text-5xl lg:text-[52px] xl:text-6xl">
              You’re in.<br /><span className="text-[var(--amber)]">Find a little wow.</span>
            </h2>
            <p className="mt-4 text-sm text-[var(--brand-muted)] sm:text-base">
              Phones, games, cameras, and good ideas.<br />Take a look around.
            </p>
            <Link
              to="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-none bg-[#F5C518] px-5 py-3 text-sm font-semibold text-[#0B1526] transition-colors hover:bg-[#FFD84D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Browse the good stuff →
            </Link>
          </div>

          <div className={`flex w-full min-w-0 justify-center lg:flex-1 lg:justify-end ${phase.showShowcasePanel ? "" : "pointer-events-none"}`}>
            <ShowcasePanel
              activeShelf={activeShelf}
              addItem={addItem}
              isInteractive={phase.showShowcasePanel}
              panelRef={panelRef}
              productsByShelf={productsByShelf}
              categories={categories}
              onSelectShelf={selectShelf}
            />
          </div>
        </div>
      </div>

      <div
        aria-hidden={!phase.showShowcasePanel}
        inert={!phase.showShowcasePanel || undefined}
        className={`absolute inset-x-0 bottom-0 z-30 flex items-center justify-between border-t border-white/15 bg-[#0B1526]/80 px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/75 backdrop-blur transition-opacity duration-300 motion-reduce:transition-none sm:px-8 lg:px-10 ${phase.showShowcasePanel ? "opacity-100" : "pointer-events-none opacity-0"}`}
      >
        <span>02 / Discover</span>
        <button
          type="button"
          onClick={() => document.getElementById("inside-store")?.scrollIntoView({
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
            block: "start",
          })}
          className="inline-flex items-center gap-2 text-right text-white transition-colors hover:text-[#F5C518] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C518]"
        >
          Scroll to step inside <span aria-hidden="true">↓</span>
        </button>
      </div>
    </section>
  )
}
