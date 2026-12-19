import { useMemo, useState } from "react"
import { FiArrowRight } from "react-icons/fi"
import { categories, PRODUCTS, getCategory, getCategoryProductCount, normalizeCategory } from "../data/catalog.js"
import { CategoryIcon } from "../components/ProductArtwork.jsx"
import ProductCard from "../components/ProductCard.jsx"
import { Link } from "../components/StorefrontLink.jsx"

function StorefrontArt() {
  return <svg viewBox="0 0 520 340" role="img" aria-label="SkyLarksPlace storefront" className="h-full w-full">
    <defs><linearGradient id="store-floor" x1="0" y1="0" x2=".8" y2="1"><stop stopColor="#101D33" /><stop offset="1" stopColor="#060D17" /></linearGradient><linearGradient id="store-door" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#5A6877" /><stop offset="1" stopColor="#1A2938" /></linearGradient></defs>
    <rect x="100" y="78" width="320" height="190" fill="#26394B" opacity=".48" stroke="#75899B" strokeOpacity=".35" />
    <rect x="110" y="88" width="300" height="35" fill="#1A2B3D" /><text x="260" y="111" textAnchor="middle" fill="#AFC0D2" fontSize="12" fontFamily="Arial" fontWeight="700">SkyLarksPlace</text>
    <rect x="112" y="123" width="296" height="145" fill="#1A2A3B" /><path d="M180 123H340V268H180Z" fill="url(#store-door)" /><path d="M196 139H324V268H196Z" fill="#26394A" stroke="#101D33" strokeWidth="12" />
    <path d="M112 178H180M340 178H408M112 225H180M340 225H408" stroke="#5A6B7D" strokeWidth="2" opacity=".38" /><path d="M70 268H450L520 340H0Z" fill="url(#store-floor)" />
  </svg>
}

export default function HomePage() {
  const [filter, setFilter] = useState("All")
  const everyday = useMemo(() => PRODUCTS.filter((product) => (
    product.tags?.includes("everyday-edit") || product.filterTags?.includes("everyday-edit")
  )), [])
  const shortlist = useMemo(() => PRODUCTS.filter((product) => product.tags?.includes("shortlist")), [])
  const selectedCategory = normalizeCategory(filter)
  const visibleEveryday = filter === "All" ? everyday : everyday.filter((product) => (
    normalizeCategory(product.category) === selectedCategory
    || product.filterTags?.some((tag) => normalizeCategory(tag) === selectedCategory)
  ))

  return <main>
    <section id="top" className="relative min-h-[560px] overflow-hidden bg-gradient-to-b from-[#4A5A69] via-[#1B2735] to-[#0B1526] text-white">
      <div className="absolute bottom-0 left-0 right-0 h-[38%] [clip-path:polygon(17%_100%,83%_100%,100%_0,0_0)] bg-[#101D33]" />
      <div className="relative z-10 mx-auto grid min-h-[560px] max-w-[1280px] items-center gap-4 px-6 sm:px-10 lg:grid-cols-[44%_56%] lg:px-10">
        <div className="py-12 lg:py-0">
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F5C518]"><span className="h-2 w-2 rounded-full bg-[#F5C518]" />A DIFFERENT KIND OF TECH STORE</p>
          <h1 className="mt-5 text-[50px] font-semibold leading-[1.08] tracking-[-0.025em] sm:text-[66px] lg:text-[76px]">Come on in.<br />Your next<br /><span className="text-[#F5C518]">favourite is<br />inside.</span></h1>
          <p className="mt-6 text-sm font-normal leading-relaxed text-slate-200 sm:text-base">Thoughtful tech. Hands-on discovery.<br />The good stuff, all in one place.</p>
        </div>
        <div className="h-[240px] sm:h-[320px] lg:h-[420px]"><StorefrontArt /></div>
      </div>
    </section>

    <section className="bg-[#0B1526] text-white">
      <div className="mx-auto grid max-w-[1280px] items-center gap-8 px-3 py-14 sm:px-6 lg:grid-cols-[38%_62%] lg:px-8 lg:py-16">
        <div>
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F5C518]"><span className="h-2 w-2 rounded-full bg-[#2563EB]" />WELCOME TO SKYLARKSPLACE</p>
          <h2 className="mt-5 text-[42px] font-semibold leading-tight tracking-[-0.02em] sm:text-[50px]">You’re in.<br /><span className="text-[#F5C518]">Find a little wow.</span></h2>
          <p className="mt-5 text-sm font-normal leading-relaxed text-slate-300">Phones, games, cameras, and good ideas.<br />Take a look around.</p>
          <Link to="/shop" className="mt-7 inline-flex h-11 items-center gap-2 rounded-lg bg-[#F5C518] px-5 text-sm font-medium text-[#0B1526] transition hover:bg-[#FFD83D]">Browse the good stuff <FiArrowRight aria-hidden /></Link>
        </div>
        <div className="min-w-0 rounded-none border border-white/10 bg-[#101D33] p-3 sm:p-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F5C518]">AN EVERYDAY EDIT</p>
          <div className="mt-2 flex items-center justify-between gap-3"><h3 className="text-xl font-semibold sm:text-2xl">Good things, daily.</h3><Link to="/shop" className="shrink-0 text-sm font-medium text-[#F5C518]">Shop all finds →</Link></div>
          <div className="mt-5 flex flex-wrap gap-2">{["All", "Accessories", "Audio", "Wearables"].map((item) => <button key={item} type="button" onClick={() => setFilter(item)} className={`rounded-full border px-4 py-1.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${filter === item ? "border-white bg-white text-[#0B1526]" : "border-white/10 bg-white/5 text-slate-300 hover:border-white/30"}`}>{item}</button>)}</div>
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">{visibleEveryday.map((product) => <ProductCard key={product.slug} product={product} variant="dark" />)}</div>
        </div>
      </div>
    </section>

    <section className="bg-[#EEF4FC]"><div className="mx-auto flex min-h-12 max-w-[1280px] items-center justify-center px-4 py-3 text-center text-xs font-normal leading-relaxed text-slate-600"><span className="mr-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2563EB]" /><span>Good things happen when you find the right tech. So we make finding it a little easier.</span><Link to="/shop" className="ml-2 hidden shrink-0 text-sm font-medium text-[#2563EB] sm:inline">• Meet your next favourite →</Link></div></section>

    <section className="bg-[#F8FAFC]">
      <div className="mx-auto max-w-[1280px] px-3 py-16 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4"><div><p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2563EB]">YOUR WORLD, UPGRADED</p><h2 className="mt-2 text-[34px] font-semibold leading-tight tracking-[-0.02em] sm:text-[42px]">Inside the store. Start anywhere.</h2><p className="mt-2 text-sm font-normal leading-relaxed text-slate-500">Explore the things you use, play, and create.</p></div><Link to="/shop" className="hidden shrink-0 text-sm font-medium text-[#2563EB] sm:block">See everything →</Link></div>
        <div className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">{categories.slice(0, 6).map((category, index) => <Link key={category.slug} to={`/shop/${category.slug}`} className="group relative min-h-[170px] rounded-none border border-slate-200 bg-white p-4 shadow-none transition-colors hover:border-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] sm:p-6"><span className="grid h-12 w-12 place-items-center rounded-none bg-[#EEF4FC] text-[#2563EB]"><CategoryIcon type={category.icon} /></span><span className="absolute right-4 top-4 text-right text-[10px] text-slate-400 sm:right-6 sm:top-5">{String(index + 1).padStart(2, "0")}<span className="mt-1 block">{getCategoryProductCount(category.slug)} items</span></span><div className="mt-7"><h3 className="text-base font-semibold leading-snug sm:text-lg">{category.title}</h3><p className="mt-1 text-xs font-normal leading-relaxed text-slate-500">{category.tagline}</p></div><span aria-hidden className="absolute bottom-4 right-4 text-xl text-slate-400 transition group-hover:text-[#2563EB] sm:bottom-6 sm:right-6">↗</span></Link>)}</div>
      </div>
    </section>

    <section id="shortlist" className="bg-white"><div className="mx-auto max-w-[1280px] px-3 py-16 sm:px-6 lg:px-8">
      <div className="flex items-end justify-between gap-4"><div><p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2563EB]">THE SKYLARKSPLACE SHORTLIST</p><h2 className="mt-2 text-[36px] font-semibold leading-tight tracking-[-0.02em] sm:text-[42px]">Worth a closer look.</h2></div><Link to="/shop" className="hidden shrink-0 text-sm font-medium text-[#2563EB] sm:block">Shop all gadgets →</Link></div>
      <div className="mt-8 grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4 lg:gap-5">{shortlist.map((product) => <ProductCard key={product.slug} product={{ ...product, categoryTitle: getCategory(product.category)?.title }} />)}</div>
    </div></section>

    <section className="relative overflow-hidden bg-[#0B1526] text-white"><span aria-hidden="true" className="pointer-events-none absolute right-[8%] top-1/2 -translate-y-1/2 select-none text-[390px] font-black leading-none text-[#1B2A42] opacity-70">N</span><div className="relative z-10 mx-auto flex min-h-[270px] max-w-[1280px] items-center px-6 py-16 sm:px-10 lg:px-10"><div className="max-w-[620px]"><p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F5C518]">A LITTLE LESS SCROLLING. A LOT MORE GOOD STUFF.</p><h2 className="mt-4 text-[42px] font-semibold leading-tight tracking-[-0.02em] sm:text-[56px]">Tech should feel<br />like <span className="text-[#F5C518]">your</span> kind of thing.</h2><p className="mt-5 max-w-[520px] text-sm font-normal leading-relaxed text-slate-300">We pick the pieces that make everyday life a bit brighter, a bit easier, and a lot more yours.</p><Link to="/shop" className="mt-5 inline-flex text-sm font-medium text-[#F5C518]">Find your thing →</Link></div></div></section>

    <section className="border-b border-slate-100 bg-white"><div className="mx-auto grid max-w-[1280px] gap-8 px-6 py-10 sm:grid-cols-3 sm:gap-4 sm:px-10 lg:px-10">
      <Link to="/genuine-products" className="flex items-center gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#EEF4FC] text-[#2563EB]"><TrustIcon type="shield" /></span><span><strong className="block text-sm font-semibold">The real deal</strong><span className="mt-1 block text-xs font-normal leading-relaxed text-slate-500">Hand-picked tech.</span></span></Link>
      <div className="flex items-center gap-4"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#EEF4FC] text-[#2563EB]"><TrustIcon type="truck" /></span><span><strong className="block text-sm font-semibold">On its way</strong><span className="mt-1 block text-xs font-normal leading-relaxed text-slate-500">Delivery across Nigeria.</span></span></div>
      <Link to="/contact" className="flex items-center gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#EEF4FC] text-[#2563EB]"><TrustIcon type="message" /></span><span><strong className="block text-sm font-semibold">Here for you</strong><span className="mt-1 block text-xs font-normal leading-relaxed text-slate-500">Easy to reach when you need us.</span></span></Link>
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
