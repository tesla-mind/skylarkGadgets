import { useMemo } from "react"
import { categories, PRODUCTS, getCategory, getCategoryProductCount } from "../data/catalog.js"
import ProductCard from "../components/products/ProductCard.jsx"
import Hero from "../components/Hero.jsx"
import { Link } from "../components/common/StorefrontLink.jsx"

export default function HomePage() {
  const shortlist = useMemo(() => PRODUCTS.filter((product) => product.tags?.includes("shortlist")), [])

  return <main>
    <Hero />

    <section className="bg-[var(--surface-2)]"><div className="mx-auto flex min-h-12 max-w-[1280px] items-center justify-center px-4 py-3 text-center text-xs font-normal leading-relaxed text-[var(--muted)]"><span className="mr-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--blue)]" /><span>Good things happen when you find the right tech. So we make finding it a little easier.</span><Link to="/shop" className="ml-2 hidden shrink-0 text-sm font-medium text-[var(--blue)] sm:inline">• Meet your next favourite →</Link></div></section>

    <section id="inside-store" className="scroll-mt-20 bg-[var(--bg)]">
      <div className="mx-auto max-w-[1280px] px-3 py-16 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4"><div><p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--blue)]">YOUR WORLD, UPGRADED</p><h2 className="mt-2 text-[34px] font-semibold leading-tight tracking-[-0.02em] sm:text-[42px]">Inside the store. Start anywhere.</h2><p className="mt-2 text-sm font-normal leading-relaxed text-[var(--muted)]">Explore the things you use, play, and create.</p></div><Link to="/shop" className="hidden shrink-0 text-sm font-medium text-[var(--blue)] sm:block">See everything →</Link></div>
        <div className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">{categories.map((category, index) => <Link key={category.slug} to={`/shop/${category.slug}`} className="group relative min-h-[170px] rounded-none border border-[var(--line)] bg-[var(--surface)] p-4 shadow-none transition-colors hover:border-[var(--focus)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] sm:p-6"><img src={category.imageUrl} alt={category.title} loading="lazy" className="h-12 w-12 object-cover" /><span className="absolute right-4 top-4 text-right text-[10px] text-[var(--muted)] sm:right-6 sm:top-5">{String(index + 1).padStart(2, "0")}<span className="mt-1 block">{getCategoryProductCount(category.slug)} items</span></span><div className="mt-7"><h3 className="text-base font-semibold leading-snug sm:text-lg">{category.title}</h3><p className="mt-1 text-xs font-normal leading-relaxed text-[var(--muted)]">{category.tagline}</p></div><span aria-hidden className="absolute bottom-4 right-4 text-xl text-[var(--muted)] transition group-hover:text-[var(--blue)] sm:bottom-6 sm:right-6">↗</span></Link>)}</div>
      </div>
    </section>

    <section id="shortlist" className="bg-[var(--surface)]"><div className="mx-auto max-w-[1280px] px-3 py-16 sm:px-6 lg:px-8">
      <div className="flex items-end justify-between gap-4"><div><p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--blue)]">THE SKYLARKSPLACE SHORTLIST</p><h2 className="mt-2 text-[36px] font-semibold leading-tight tracking-[-0.02em] sm:text-[42px]">Worth a closer look.</h2></div><Link to="/shop" className="hidden shrink-0 text-sm font-medium text-[var(--blue)] sm:block">Shop all gadgets →</Link></div>
      <div className="mt-8 grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4 lg:gap-5">{shortlist.map((product) => <ProductCard key={product.slug} product={{ ...product, categoryTitle: getCategory(product.category)?.title }} />)}</div>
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
