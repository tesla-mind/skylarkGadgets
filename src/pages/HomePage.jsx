import { useEffect, useMemo, useState } from "react"
import ProductCard from "../components/products/ProductCard.jsx"
import Hero from "../components/Hero.jsx"
import { Link } from "../components/common/StorefrontLink.jsx"
import { useCatalogStore } from "../store/useCatalogStore.js"
import { normalizeCategory, productBelongsToCategory } from "../utils/storefront/categories.js"
import { createUniqueKeys } from "../utils/uniqueKeys.js"

const CATEGORY_IMAGES = {
  laptops: "/skylarkImages/assets/laptops/hp/HP EliteBook 645 G9 (12th Gen AMD Ryzen PRO Beasts) 1.jpeg",
  earbuds: "/skylarkImages/assets/Audio/earPods/AirPods Pro (2nd Gen).jpeg",
  phones: "/skylarkImages/assets/Phones/google/Google Pixel 9 128GB.jpeg",
  games: "/skylarkImages/assets/games/PlayStation 5 Slim Disc Edition.jpeg",
  audio: "/skylarkImages/assets/Audio/Speaker/Charge 5 Speaker.jpeg",
  watches: "/skylarkImages/assets/Watches/Apple Watch Series 9 45mm.jpeg",
}

function categoryImage(category) {
  const key = normalizeCategory(category.name || category.title || category.slug)
  if (CATEGORY_IMAGES[key]) return CATEGORY_IMAGES[key]
  if (/earbud|earphone|airpod/.test(key)) return CATEGORY_IMAGES.earbuds
  if (/headphone|headset/.test(key)) return "/skylarkImages/assets/Audio/headSet/WH-1000XM5 Headphones.jpeg"
  if (/phone|mobile/.test(key)) return CATEGORY_IMAGES.phones
  if (/laptop|computer|notebook/.test(key)) return CATEGORY_IMAGES.laptops
  if (/game|console|playstation/.test(key)) return CATEGORY_IMAGES.games
  if (/watch|wearable/.test(key)) return CATEGORY_IMAGES.watches
  if (/audio|speaker/.test(key)) return CATEGORY_IMAGES.audio
  return null
}

function isAvailableProduct(product) {
  const activeFlags = [product.isActive, product.is_active, product.active, product.available, product.isAvailable]
  if (activeFlags.some((flag) => flag === false || String(flag).trim().toLowerCase() === "false")) return false
  return !["inactive", "draft", "archived", "deleted", "unavailable"].includes(
    String(product.status || "").trim().toLowerCase(),
  )
}

function categoryProductCount(category, products) {
  const providedCount = category.productCount
  if (providedCount != null && String(providedCount).trim() !== "") {
    const parsedCount = Number(providedCount)
    if (Number.isSafeInteger(parsedCount) && parsedCount >= 0) return parsedCount
  }
  return products.filter((product) => (
    isAvailableProduct(product) && productBelongsToCategory(product, category)
  )).length
}

function createdAtTimestamp(product) {
  const value = product.createdAt ?? product.created_at
  if (value == null || value === "") return null
  const timestamp = new Date(value).getTime()
  return Number.isFinite(timestamp) ? timestamp : null
}

function sortNewestFirst(products) {
  return [...products].sort((left, right) => {
    const leftCreatedAt = createdAtTimestamp(left)
    const rightCreatedAt = createdAtTimestamp(right)
    if (leftCreatedAt != null && rightCreatedAt != null && leftCreatedAt !== rightCreatedAt) {
      return rightCreatedAt - leftCreatedAt
    }
    if (leftCreatedAt != null && rightCreatedAt == null) return -1
    if (leftCreatedAt == null && rightCreatedAt != null) return 1

    const leftId = String(left.productId ?? left.id ?? left._id ?? left.slug ?? "")
    const rightId = String(right.productId ?? right.id ?? right._id ?? right.slug ?? "")
    return rightId.localeCompare(leftId, undefined, { numeric: true, sensitivity: "base" })
      || rightId.localeCompare(leftId)
  })
}

export default function HomePage() {
  const { products, categories, loading, error, loadProducts } = useCatalogStore()
  const [hasLoaded, setHasLoaded] = useState(false)
  useEffect(() => {
    let active = true
    loadProducts().finally(() => {
      if (active) setHasLoaded(true)
    })
    return () => { active = false }
  }, [loadProducts])
  const shortlist = useMemo(() => {
    const availableProducts = products.filter(isAvailableProduct)
    return sortNewestFirst(availableProducts).slice(0, 4)
  }, [products])
  const [failedCategoryImages, setFailedCategoryImages] = useState(() => new Set())
  const categoryTitle = (product) => categories.find((category) => (
    category.slug === (typeof product.category === "object" ? product.category?.slug : product.category)
  ))?.title || product.categoryTitle
  const categoryKeys = createUniqueKeys(categories, (category) => (
    category.categoryId ?? category.id ?? category._id ?? category.slug
  ), "home-category")
  const productKeys = createUniqueKeys(shortlist, (product) => (
    product.productId ?? product.id ?? product._id ?? product.slug
  ), "home-product")
  return <main>
    <Hero />

    <section className="bg-[var(--surface-2)]"><div className="mx-auto flex min-h-12 max-w-[1280px] items-center justify-center px-4 py-3 text-center text-xs font-normal leading-relaxed text-[var(--muted)]"><span className="mr-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--blue)]" /><span>Good things happen when you find the right tech. So we make finding it a little easier.</span><Link to="/shop" className="ml-2 hidden shrink-0 text-sm font-medium text-[var(--blue)] sm:inline">• Meet your next favourite →</Link></div></section>

    <section id="inside-store" className="scroll-mt-20 bg-[var(--bg)]">
      <div className="mx-auto max-w-[1280px] px-3 py-16 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4"><div><p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2563EB]">YOUR WORLD, UPGRADED</p><h2 className="mt-2 text-[34px] font-semibold leading-tight tracking-[-0.02em] sm:text-[42px]">Inside the store. Start anywhere.</h2><p className="mt-2 text-sm font-normal leading-relaxed text-slate-500">Explore the things you use, play, and create.</p></div><Link to="/shop" className="hidden shrink-0 text-sm font-medium text-[#2563EB] sm:block">See everything →</Link></div>
        {categories.length ? (
          <div className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {categories.map((category, index) => {
              const key = categoryKeys[index]
              const image = categoryImage(category)
              const count = categoryProductCount(category, products)
              return (
                <Link
                  key={key}
                  to={`/shop/${category.slug}`}
                  className="group relative min-h-[170px] rounded-none border border-slate-200 bg-white p-4 shadow-none transition-colors hover:border-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] sm:p-6"
                >
                  <span className="absolute right-4 top-4 text-right text-[10px] text-slate-400 sm:right-6 sm:top-5">
                    {String(index + 1).padStart(2, "0")}
                    <span className="mt-1 block">{count} {count === 1 ? "item" : "items"}</span>
                  </span>
                  <div className="mt-7 flex items-center gap-3">
                    <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-lg bg-slate-50 sm:h-16 sm:w-16">
                      {image && !failedCategoryImages.has(key)
                        ? (
                          <img
                            src={image}
                            alt=""
                            loading="lazy"
                            onError={() => setFailedCategoryImages((current) => new Set(current).add(key))}
                            className="h-full w-full object-contain"
                          />
                        )
                        : <span aria-hidden className="grid h-full w-full place-items-center text-xl font-semibold text-slate-300">{category.title?.slice(0, 1) || "•"}</span>}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-base font-semibold leading-snug sm:text-lg">{category.title}</span>
                      <span className="mt-1 block text-xs font-normal leading-relaxed text-slate-500">{category.tagline}</span>
                    </span>
                  </div>
                  <span aria-hidden className="absolute bottom-4 right-4 text-xl text-slate-400 transition group-hover:text-[#2563EB] sm:bottom-6 sm:right-6">↗</span>
                </Link>
              )
            })}
          </div>
        ) : <p className="mt-8 rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Data not available yet.</p>}
      </div>
    </section>

    <section id="shortlist" className="bg-white"><div className="mx-auto max-w-[1280px] px-3 py-16 sm:px-6 lg:px-8">
      <div className="flex items-end justify-between gap-4"><div><p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2563EB]">THE SKYLARKSPLACE SHORTLIST</p><h2 className="mt-2 text-[36px] font-semibold leading-tight tracking-[-0.02em] sm:text-[42px]">Worth a closer look.</h2></div><Link to="/shop" className="hidden shrink-0 text-sm font-medium text-[#2563EB] sm:block">Shop all gadgets →</Link></div>
      {loading || !hasLoaded
        ? <p role="status" className="mt-8 rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">Loading products…</p>
        : error
          ? <p role="alert" className="mt-8 rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">Products could not be loaded right now.</p>
          : shortlist.length
            ? <div className="mt-8 grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4 lg:gap-5">{shortlist.map((product, index) => <ProductCard key={productKeys[index]} product={{ ...product, categoryTitle: categoryTitle(product) }} />)}</div>
            : <p className="mt-8 rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">No products available yet.</p>}
    </div></section>

    <section className="relative overflow-hidden bg-[var(--brand-bg)] text-white"><span aria-hidden="true" className="pointer-events-none absolute right-[8%] top-1/2 -translate-y-1/2 select-none text-[390px] font-black leading-none text-[#1B2A42] opacity-70">N</span><div className="relative z-10 mx-auto flex min-h-[270px] max-w-[1280px] items-center px-6 py-16 sm:px-10 lg:px-10"><div className="max-w-[620px]"><p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--amber)]">A LITTLE LESS SCROLLING. A LOT MORE GOOD STUFF.</p><h2 className="mt-4 text-[42px] font-semibold leading-tight tracking-[-0.02em] sm:text-[56px]">Tech should feel<br />like <span className="text-[var(--amber)]">your</span> kind of thing.</h2><p className="mt-5 max-w-[520px] text-sm font-normal leading-relaxed text-[var(--brand-muted)]">We pick the pieces that make everyday life a bit brighter, a bit easier, and a lot more yours.</p><Link to="/shop" className="mt-5 inline-flex text-sm font-medium text-[var(--amber)]">Find your thing →</Link></div></div></section>

    <section className="border-b border-[var(--line)] bg-[var(--surface)]"><div className="mx-auto grid max-w-[1280px] gap-8 px-6 py-10 sm:grid-cols-3 sm:gap-4 sm:px-10 lg:px-10">
      <Link to="/genuine-products" className="flex items-center gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--surface-2)] text-[var(--blue)]"><TrustIcon type="shield" /></span><span><strong className="block text-sm font-semibold">The real deal</strong><span className="mt-1 block text-xs font-normal leading-relaxed text-[var(--muted)]">Hand-picked tech.</span></span></Link>
      <div className="flex items-center gap-4"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--surface-2)] text-[var(--blue)]"><TrustIcon type="truck" /></span><span><strong className="block text-sm font-semibold">On its way</strong><span className="mt-1 block text-xs font-normal leading-relaxed text-[var(--muted)]">Delivery across Nigeria.</span></span></div>
      <Link to="/contact" className="flex items-center gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--surface-2)] text-[var(--blue)]"><TrustIcon type="message" /></span><span><strong className="block text-sm font-semibold">Here for you</strong><span className="mt-1 block text-xs font-normal leading-relaxed text-[var(--muted)]">Easy to reach when you need us.</span></span></Link>
    </div></section>
  </main>
}

function TrustIcon({ type }) {
  const paths = {
    shield: <><path d="M12 3 19 6v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3Z" /><path d="m9 12 2 2 4-4" /></>,
    truck: <><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7z" /><circle cx="7" cy="18" r="2" /><circle cx="18" cy="18" r="2" /></>,
    message: <><path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 8 8 0 0 1-3-.6L4 20l1.5-4A7.4 7.4 0 0 1 4 11.5 7.5 7.5 0 0 1 12 4a7.5 7.5 0 0 1 8 7.5Z" /></>,
  }
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>{paths[type]}</svg>
}
