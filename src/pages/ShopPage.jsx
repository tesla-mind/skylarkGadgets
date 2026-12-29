import { useMemo, useState } from "react"
import { useParams } from "react-router-dom"
import { categories, getCategory, getCategoryProductCount, normalizeCategory, PRODUCTS } from "../data/catalog.js"
import ProductCard from "../components/products/ProductCard.jsx"
import { Link } from "../components/common/StorefrontLink.jsx"

export default function ShopPage() {
  const { categorySlug } = useParams()
  const normalizedCategory = categorySlug ? normalizeCategory(categorySlug) : null
  const category = normalizedCategory ? getCategory(normalizedCategory) : null
  const [sort, setSort] = useState("featured")
  const visibleProducts = useMemo(() => {
    const filtered = normalizedCategory
      ? PRODUCTS.filter((product) => normalizeCategory(product.category) === normalizedCategory)
      : PRODUCTS
    const sorted = [...filtered]
    if (sort === "low" || sort === "high") {
      sorted.sort((a, b) => {
        if (a.price == null && b.price == null) return 0
        if (a.price == null) return 1
        if (b.price == null) return -1
        return sort === "low" ? a.price - b.price : b.price - a.price
      })
    }
    if (sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name))
    return sorted
  }, [normalizedCategory, sort])

  return <main className="bg-[var(--bg)]">
    <section className="bg-[var(--brand-bg)] text-white"><div className="mx-auto max-w-[1280px] px-3 py-12 sm:px-6 lg:px-8"><p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--amber)]">EXPLORE THE COLLECTION</p><h1 className="mt-3 text-4xl font-semibold leading-tight tracking-[-0.025em] sm:text-5xl">{category?.title || "Shop all"}</h1><p className="mt-3 text-sm font-normal leading-relaxed text-[var(--brand-muted)]">{category?.tagline || "Good things for the everyday."}</p></div></section>
    <section className="mx-auto max-w-[1280px] px-3 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-6">
        <div className="relative w-full min-w-0 md:max-w-[600px] md:flex-1 lg:max-w-[700px] xl:max-w-[760px]">
          <nav aria-label="Product categories" className="flex flex-nowrap items-center gap-2 overflow-x-auto overflow-y-hidden scroll-smooth overscroll-x-contain py-1 [scrollbar-width:thin]">
            <Link to="/shop" aria-current={!normalizedCategory ? "page" : undefined} className={`inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium ${!normalizedCategory ? "border-[var(--blue)] bg-[var(--blue)] text-white" : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--blue)]"}`}>All ({PRODUCTS.length})</Link>
            {categories.map((entry) => <Link key={entry.slug} to={`/shop/${entry.slug}`} aria-current={normalizedCategory === entry.slug ? "page" : undefined} className={`inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium ${normalizedCategory === entry.slug ? "border-[var(--blue)] bg-[var(--blue)] text-white" : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--blue)]"}`}>{entry.title} ({getCategoryProductCount(entry.slug)})</Link>)}
          </nav>
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[var(--bg)] to-transparent" />
        </div>
        <div className="flex shrink-0 items-center justify-between gap-4 whitespace-nowrap md:justify-end">
          <p aria-live="polite" className="shrink-0 whitespace-nowrap text-sm tabular-nums text-[var(--muted)]">{visibleProducts.length} {visibleProducts.length === 1 ? "item" : "items"}</p>
          <label className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap text-sm font-medium">
            <span className="shrink-0 whitespace-nowrap text-sm">Sort</span>
            <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort products" className="h-9 shrink-0 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"><option value="featured">Featured</option><option value="low">Price: Low to High</option><option value="high">Price: High to Low</option><option value="name">Name A–Z</option></select>
          </label>
        </div>
      </div>
      {visibleProducts.length ? <div className="mt-8 grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">{visibleProducts.map((product) => <ProductCard key={product.slug} product={{ ...product, categoryTitle: getCategory(product.category)?.title }} />)}</div> : <div className="mt-10 rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-6 py-14 text-center"><h2 className="text-2xl font-semibold tracking-[-0.02em]">Nothing in this collection just yet.</h2><p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">Explore everything else while we add more.</p><Link to="/shop" className="mt-5 inline-flex rounded-lg bg-[var(--blue)] px-5 py-3 text-sm font-medium text-white">Browse all products</Link></div>}
    </section>
  </main>
}
