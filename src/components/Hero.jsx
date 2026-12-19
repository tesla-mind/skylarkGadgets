import { useEffect, useMemo, useRef, useState } from "react"
import { PRODUCTS, formatNaira, getCategory, normalizeCategory } from "../data/catalog.js"
import { Link } from "./common/StorefrontLink.jsx"
import { ProductArtwork } from "./products/ProductArtwork.jsx"

const ANIMATION_DURATION = 5000

const SHELVES = [
  { id: "flagship", label: "Flagship", categories: ["phones", "laptops", "gaming-consoles", "audio"] },
  { id: "games", label: "Games", categories: ["gaming-consoles", "games"] },
  { id: "creator", label: "Creator", categories: ["cameras", "audio", "laptops"] },
  { id: "daily", label: "Daily", categories: ["wearables", "accessories", "audio"] },
]

const INITIAL_PHASE = {
  showSettledUI: false,
  showDesktopPanel: false,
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

function getShelfProducts(categories) {
  const groups = categories.map((category) => PRODUCTS.filter((product) => (
    normalizeCategory(product.category) === normalizeCategory(category)
  )))
  const products = []
  const seenSlugs = new Set()
  const groupLength = Math.max(0, ...groups.map((group) => group.length))

  for (let index = 0; index < groupLength && products.length < 4; index += 1) {
    groups.forEach((group) => {
      const product = group[index]
      if (product?.slug && !seenSlugs.has(product.slug) && products.length < 4) {
        seenSlugs.add(product.slug)
        products.push(product)
      }
    })
  }

  return products
}

function StorefrontScene({ svgRef, isDesktop }) {
  return (
    <svg
      ref={svgRef}
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
    >
      <defs>
        <linearGradient id="store-exterior-sky" x1="0" y1="0" x2="1" y2="0.8">
          <stop stopColor="#2F3C4C" />
          <stop offset="0.58" stopColor="#5C6876" />
          <stop offset="1" stopColor="#39485A" />
        </linearGradient>
        <linearGradient id="store-exterior-floor" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#A9B2BC" />
          <stop offset="1" stopColor="#778493" />
        </linearGradient>
        <linearGradient id="store-glass" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#8193A5" stopOpacity="0.34" />
          <stop offset="1" stopColor="#132237" stopOpacity="0.72" />
        </linearGradient>
        <linearGradient id="aisle-floor" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#26394C" />
          <stop offset="1" stopColor="#0B1526" />
        </linearGradient>
      </defs>

      <g id="store-exterior-backdrop">
        <rect width="1600" height="900" fill="url(#store-exterior-sky)" />
        <rect y="610" width="1600" height="290" fill="url(#store-exterior-floor)" />
        <path d="M0 610H1600" stroke="#D3D9DF" strokeOpacity="0.42" strokeWidth="3" />
      </g>

      <g id="showroom-interior" style={{ opacity: 0 }}>
        <g id="aisle-shell">
          <rect x="610" y="280" width="380" height="430" fill="#121F31" />
          <path d="M610 280H990L820 430H780Z" fill="#26394B" />
          <path d="M610 280L780 430V710H610Z" fill="#1A293B" />
          <path d="M990 280L820 430V710H990Z" fill="#17263A" />
          <path d="M610 710H990L820 430H780Z" fill="url(#aisle-floor)" />
          <path d="M800 430V710M780 430L680 710M820 430L920 710" stroke="#526174" strokeOpacity="0.34" strokeWidth="2" />
        </g>

        <g id="ceiling-recessed-panels">
          <path d="M752 310H848L833 335H767Z" fill="#F2EDE0" fillOpacity="0.88" />
          <path d="M728 350H872L850 379H750Z" fill="#E8E4D9" fillOpacity="0.72" />
          <path d="M696 397H904L873 426H727Z" fill="#DDD9CF" fillOpacity="0.56" />
        </g>

        <g id="ceiling-linear-lights" fill="none" stroke="#F5C518" strokeLinecap="round">
          <g strokeOpacity="0.24" strokeWidth="12">
            <path d="M770 342H830" />
            <path d="M746 382H854" />
            <path d="M714 429H886" />
            <path d="M675 484H925" />
          </g>
          <g strokeOpacity="0.96" strokeWidth="4">
            <path d="M770 342H830" />
            <path d="M746 382H854" />
            <path d="M714 429H886" />
            <path d="M675 484H925" />
          </g>
        </g>

        <g id="aisle-shelves-left">
          <path d="M618 460L775 478V516L618 500Z" fill="#0B1526" stroke="#506174" strokeWidth="3" />
          <path d="M618 500L775 516V575L618 555Z" fill="#1B2A3D" stroke="#3D4D60" strokeWidth="3" />
          <path d="M633 454L636 420H656V458M679 460V427H701V464M730 467V438H747V470" fill="#111D2F" stroke="#2563EB" strokeWidth="3" />
          <path d="M618 555L775 575V631L618 606Z" fill="#101D30" stroke="#435368" strokeWidth="3" />
          <path d="M648 550V520H668V554M709 559V527H733V562" fill="#0B1526" stroke="#F5C518" strokeWidth="3" />
        </g>

        <g id="aisle-shelves-right">
          <path d="M982 478L1139 460V500L982 516Z" fill="#0B1526" stroke="#506174" strokeWidth="3" />
          <path d="M982 516L1139 500V555L982 575Z" fill="#1B2A3D" stroke="#3D4D60" strokeWidth="3" />
          <path d="M1023 464V427H1045V460M1065 458V420H1084V454M1100 453V414H1118V450" fill="#111D2F" stroke="#F5C518" strokeWidth="3" />
          <path d="M982 575L1139 555V606L982 631Z" fill="#101D30" stroke="#435368" strokeWidth="3" />
          <path d="M1005 562V527H1027V559M1062 554V520H1085V550" fill="#0B1526" stroke="#2563EB" strokeWidth="3" />
        </g>

        <g id="central-counter">
          <rect x="744" y="522" width="112" height="70" fill="#0B1526" stroke="#526174" strokeWidth="3" />
          <path d="M744 532H856" stroke="#F5C518" strokeWidth="4" />
          <path d="M758 592V614M842 592V614" stroke="#18283B" strokeWidth="8" />
        </g>
      </g>

      <g transform={isDesktop ? "translate(120 0)" : undefined}>
        <g id="facade-group">
          <g id="outer-pillars">
            <rect x="280" y="145" width="1040" height="550" fill="#132135" />
            <rect x="280" y="145" width="82" height="550" fill="#0B1526" />
            <rect x="1238" y="145" width="82" height="550" fill="#0B1526" />
            <rect x="352" y="252" width="896" height="24" fill="#202F42" />
          </g>

          <g id="side-windows-shelves">
            <rect x="370" y="292" width="266" height="326" fill="#1A2A3D" stroke="#526174" strokeWidth="5" />
            <rect x="964" y="292" width="266" height="326" fill="#1A2A3D" stroke="#526174" strokeWidth="5" />
            <path d="M372 405H634M372 512H634M966 405H1228M966 512H1228" stroke="#738295" strokeOpacity="0.44" strokeWidth="5" />
            <rect x="420" y="346" width="42" height="52" rx="5" fill="#0B1526" stroke="#2563EB" strokeWidth="5" />
            <rect x="520" y="354" width="58" height="42" fill="#0B1526" stroke="#F5C518" strokeWidth="4" />
            <path d="M1010 388V342Q1038 310 1066 342V388M1007 370H1020V402H1007ZM1056 370H1069V402H1056Z" fill="none" stroke="#F5C518" strokeWidth="6" />
            <rect x="1112" y="344" width="50" height="54" rx="5" fill="#0B1526" stroke="#2563EB" strokeWidth="5" />
            <path d="M436 488H574M1018 488H1170" stroke="#101D30" strokeWidth="8" />
          </g>

          <g id="fascia-sign">
            <rect x="330" y="154" width="940" height="102" fill="#0B1526" />
            <text x="800" y="221" textAnchor="middle" fill="#F8FAFC" fontSize="48" fontFamily="Arial" fontWeight="700" letterSpacing="1">SkyLarksPlace</text>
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
      </g>
    </svg>
  )
}

function ShowcasePanel({
  activeShelf,
  isInteractive,
  panelRef,
  productsByShelf,
  setActiveShelf,
}) {
  const shelf = SHELVES.find((item) => item.id === activeShelf) || SHELVES[0]
  const products = productsByShelf[shelf.id] || []

  return (
    <div
      ref={panelRef}
      role="region"
      aria-label="Curated product shelf"
      aria-hidden={!isInteractive}
      inert={!isInteractive || undefined}
      className={`w-full max-w-[420px] rounded-2xl overflow-hidden border border-white/15 bg-[#0B1526]/82 p-3.5 shadow-[0_18px_50px_rgba(0,0,0,0.45)] backdrop-blur-md xl:max-w-[460px] xl:p-4 ${isInteractive ? "pointer-events-auto" : "pointer-events-none"}`}
      style={{ opacity: 0, transform: "translateY(16px)", willChange: "transform, opacity" }}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="whitespace-nowrap text-[9px] font-semibold uppercase tracking-[0.16em] text-[#F5C518]">
          Curated shelf · {shelf.label}
        </p>
        <Link to="/shop" className="whitespace-nowrap text-[10px] font-semibold text-[#F5C518] hover:text-[#FFD33D]">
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
              aria-pressed={isActive}
              disabled={!isInteractive}
              onClick={() => setActiveShelf(item.id)}
              className={`whitespace-nowrap rounded-none border px-2 py-1 text-center text-[10px] font-semibold uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5C518] ${
                isActive
                  ? "border-[#F5C518] bg-[#F5C518] text-[#0B1526]"
                  : "border-white/15 text-slate-300 hover:border-white/40 hover:text-white"
              }`}
            >
              {item.label}
            </button>
          )
        })}
      </div>

      {products.length > 0 ? (
        <div className="grid grid-cols-2 gap-2">
          {products.map((product) => {
            const categoryTitle = getCategory(product.category)?.title || product.category || ""
            const metadata = [product.brand, categoryTitle].filter(Boolean).join(" · ")
            const price = product.price === null
              || product.price === undefined
              || !Number.isFinite(Number(product.price))
              || Number(product.price) <= 0
              ? "Ask on WhatsApp"
              : formatNaira(product.price)

            return (
              <Link
                key={product.slug}
                to={`/product/${product.slug}`}
                aria-label={`${product.name}, ${price}`}
                className="group flex min-w-0 items-center gap-2.5 rounded-xl overflow-hidden border border-white/10 bg-[#101D33]/90 p-1.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#F5C518] hover:bg-[#13233D] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5C518]"
              >
                <span className="relative aspect-square h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#0B1526] xl:h-[60px] xl:w-[60px]">
                  <span className="block h-full w-full transition-transform duration-300 group-hover:scale-[1.05]">
                    <ProductArtwork
                      product={product}
                      className="flex h-full w-full items-center justify-center"
                      imageClassName="h-full w-full object-contain p-1"
                    />
                  </span>
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-[9px] uppercase tracking-wide text-slate-400">{metadata}</span>
                  <span className="line-clamp-2 text-[11px] font-semibold leading-tight text-white">{product.name}</span>
                  <span className="mt-0.5 truncate text-[11px] font-semibold tabular-nums text-[#F5C518]">{price}</span>
                </span>
              </Link>
            )
          })}
        </div>
      ) : (
        <p className="py-3 text-xs text-slate-300">No products in this collection yet.</p>
      )}
    </div>
  )
}

export default function Hero() {
  const [isDesktop, setIsDesktop] = useState(() => (
    typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches
  ))
  const [phase, setPhase] = useState(INITIAL_PHASE)
  const [activeShelf, setActiveShelf] = useState("flagship")
  const isDesktopRef = useRef(isDesktop)
  const phaseRef = useRef(INITIAL_PHASE)
  const progressRef = useRef(0)
  const animationControlRef = useRef(null)
  const svgRef = useRef(null)
  const dimOverlayRef = useRef(null)
  const introCopyRef = useRef(null)
  const settledCopyRef = useRef(null)
  const panelRef = useRef(null)

  isDesktopRef.current = isDesktop

  const productsByShelf = useMemo(() => Object.fromEntries(
    SHELVES.map((shelf) => [shelf.id, getShelfProducts(shelf.categories)]),
  ), [])

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)")
    const updateDesktop = (event) => {
      isDesktopRef.current = event.matches
      setIsDesktop(event.matches)
    }

    query.addEventListener("change", updateDesktop)
    return () => query.removeEventListener("change", updateDesktop)
  }, [])

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return undefined

    const layer = (id) => svg.querySelector(`#${id}`)
    const exterior = layer("store-exterior-backdrop")
    const facade = layer("facade-group")
    const doors = [layer("door-left"), layer("door-right")]
    const interior = layer("showroom-interior")
    const aisleShell = layer("aisle-shell")
    const ceilingLights = layer("ceiling-linear-lights")
    const ceilingPanels = layer("ceiling-recessed-panels")
    const shelves = [layer("aisle-shelves-left"), layer("aisle-shelves-right")]
    const counter = layer("central-counter")
    const dimOverlay = dimOverlayRef.current
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
    let rafId = 0
    let startTime = null
    let disposed = false

    const commitPhase = (next) => {
      const previous = phaseRef.current
      if (
        previous.showSettledUI === next.showSettledUI
        && previous.showDesktopPanel === next.showDesktopPanel
      ) return
      phaseRef.current = next
      setPhase(next)
    }

    const setSvgTransform = (element, transform, origin = "800px 500px", transformBox = "view-box") => {
      if (!element) return
      element.style.transformBox = transformBox
      element.style.transformOrigin = origin
      element.style.transform = transform
    }

    const applyFrame = (value) => {
      const progress = clamp(value)
      progressRef.current = progress

      const approach = smoothstep(range(progress, 0, 0.3))
      const dolly = smoothstep(range(progress, 0.18, 0.72))
      const introFade = smoothstep(range(progress, 0.64, 0.80))
      const settledFade = smoothstep(range(progress, 0.70, 0.80))
      const panelFade = isDesktopRef.current ? smoothstep(range(progress, 0.76, 1)) : 0
      const dim = smoothstep(range(progress, 0.64, 0.82))

      if (exterior) exterior.style.opacity = String(1 - smoothstep(range(progress, 0.06, 0.36)))
      if (facade) {
        facade.style.opacity = String(1 - smoothstep(range(progress, 0.18, 0.42)))
        setSvgTransform(facade, `scale(${1 + approach * 2.6})`, "800px 510px")
      }
      setSvgTransform(doors[0], `translateX(${-approach * 115}%)`, "center", "fill-box")
      setSvgTransform(doors[1], `translateX(${approach * 115}%)`, "center", "fill-box")
      if (interior) interior.style.opacity = String(smoothstep(range(progress, 0.18, 0.42)))
      setSvgTransform(aisleShell, `scale(${1 + dolly * 0.24})`, "800px 470px")
      setSvgTransform(ceilingLights, `translateY(${-dolly * 118}px) scale(${1 + dolly * 0.64})`, "800px 430px")
      setSvgTransform(ceilingPanels, `translateY(${-dolly * 76}px) scale(${1 + dolly * 0.42})`, "800px 390px")
      setSvgTransform(shelves[0], `translate(${-dolly * 178}px, ${dolly * 92}px) scale(${1 + dolly * 0.42})`, "800px 500px")
      setSvgTransform(shelves[1], `translate(${dolly * 178}px, ${dolly * 92}px) scale(${1 + dolly * 0.42})`, "800px 500px")
      setSvgTransform(counter, `translateY(${dolly * 34}px) scale(${1 + dolly * 0.85})`, "800px 555px")
      if (dimOverlay) dimOverlay.style.opacity = String(dim * 0.76)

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
        panelRef.current.style.pointerEvents = isDesktopRef.current && progress >= 1 ? "auto" : "none"
      }

      commitPhase({
        showSettledUI: progress >= 0.8,
        showDesktopPanel: isDesktopRef.current && progress >= 1,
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
        applyFrame(1)
        return
      }
      applyFrame(0)
      rafId = window.requestAnimationFrame(tick)
    }

    const handleReducedMotionChange = (event) => {
      if (event.matches) finishAnimation()
    }

    const controller = {
      sync: () => applyFrame(progressRef.current),
    }

    animationControlRef.current = controller
    reducedMotionQuery.addEventListener("change", handleReducedMotionChange)

    if (reducedMotionQuery.matches) finishAnimation()
    else startAnimation()

    return () => {
      disposed = true
      cancelFrame()
      reducedMotionQuery.removeEventListener("change", handleReducedMotionChange)
      if (animationControlRef.current === controller) animationControlRef.current = null
    }
  }, [])

  useEffect(() => {
    animationControlRef.current?.sync()
  }, [isDesktop])

  return (
    <section className="relative w-full h-[85vh] supports-[height:100svh]:h-[85svh] min-h-[540px] max-h-[780px] overflow-hidden bg-[#0B1526] text-white">
      <div aria-hidden="true" className="pointer-events-none select-none absolute inset-0 z-0 overflow-hidden">
        <StorefrontScene svgRef={svgRef} isDesktop={isDesktop} />
      </div>

      <div
        id="left-readability-scrim"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-r from-[#0B1526]/90 via-[#0B1526]/60 to-transparent max-lg:from-[#0B1526]/75 max-lg:via-[#0B1526]/50 max-lg:to-[#0B1526]/30"
      />
      <div
        ref={dimOverlayRef}
        id="interior-dim-overlay"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[3] bg-[#0B1526]"
        style={{ opacity: 0 }}
      />

      <div className="relative z-20 mx-auto flex h-full w-full max-w-7xl items-center px-5 py-10 sm:px-8 sm:py-12 lg:px-10 xl:px-12">
        <div
          ref={introCopyRef}
          aria-hidden={phase.showSettledUI}
          inert={phase.showSettledUI || undefined}
          className="pointer-events-none absolute inset-x-5 top-1/2 max-w-lg -translate-y-1/2 text-center sm:inset-x-8 lg:inset-x-10 lg:text-left xl:inset-x-12"
          style={{ opacity: 1, transform: "translateY(-50%)", willChange: "transform, opacity" }}
        >
          <p className="flex items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F5C518] lg:justify-start">
            <span className="h-2 w-2 rounded-full bg-[#F5C518]" />
            A DIFFERENT KIND OF TECH STORE
          </p>
          <h1 className="mt-5 text-4xl font-semibold leading-[0.98] tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl">
            Come on in.<br />Your next<br /><span className="text-[#F5C518]">favourite is<br />inside.</span>
          </h1>
          <p className="mt-6 text-sm font-normal leading-relaxed text-slate-100/90 sm:text-base">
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
            <p className="flex items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F5C518] lg:justify-start">
              <span className="h-2 w-2 rounded-full bg-[#F5C518]" />
              WELCOME TO SKYLARKSPLACE
            </p>
            <h2 className="mt-5 text-4xl font-bold leading-[0.98] tracking-tight sm:text-5xl lg:text-[52px] xl:text-6xl">
              You’re in.<br /><span className="text-[#F5C518]">Find a little wow.</span>
            </h2>
            <p className="mt-4 text-sm text-slate-200/90 sm:text-base">
              Phones, games, cameras, and good ideas.<br />Take a look around.
            </p>
            <Link
              to="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-none bg-[#F5C518] px-5 py-3 text-sm font-semibold text-[#0B1526] transition-colors hover:bg-[#FFD33D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Browse the good stuff →
            </Link>
          </div>

          {isDesktop && (
            <div className="hidden lg:flex lg:flex-1 lg:min-w-0 lg:justify-end">
              <ShowcasePanel
                activeShelf={activeShelf}
                isInteractive={phase.showDesktopPanel}
                panelRef={panelRef}
                productsByShelf={productsByShelf}
                setActiveShelf={setActiveShelf}
              />
            </div>
          )}
        </div>
      </div>

    </section>
  )
}
