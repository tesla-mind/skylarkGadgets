import { useMemo, useState } from "react"
import { FiSearch } from "react-icons/fi"
import { getCategory, products } from "../data/catalog.js"
import ProductCard from "../components/ProductCard.jsx"
import { Link } from "../components/StorefrontLink.jsx"
import { useLocation } from "../context/locationContext.js"

const suggestions = ["iPhone", "PS5", "Sony", "MacBook"]

export default function SearchPage() {
  const location = useLocation()
  const queryParam = new URLSearchParams(location.search).get("q") || ""
  const [query, setQuery] = useState(queryParam)

  const results = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean).map((term) => term === "ps5" ? "playstation" : term)
    if (!terms.length) return []
    return products.filter((product) => {
      const category = getCategory(product.category)?.title || ""
      const searchable = `${product.name} ${product.brand} ${category} ${product.specs.join(" ")}`.toLowerCase()
      return terms.every((term) => searchable.includes(term))
    })
  }, [query])

  const updateQuery = (value) => {
    setQuery(value)
    const search = value.trim() ? `?q=${encodeURIComponent(value.trim())}` : ""
    window.history.replaceState(window.history.state, "", `/search${search}`)
  }

  return <main className="min-h-[65vh] bg-[#F8FAFC]">
    <section className="bg-[#0B1526] text-white"><div className="mx-auto max-w-[1280px] px-6 py-12 sm:px-10 lg:px-10"><p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F5C518]">FIND YOUR THING</p><h1 className="mt-3 text-4xl font-semibold leading-tight tracking-[-0.025em] sm:text-5xl">Search the good stuff.</h1><div className="relative mt-7 max-w-2xl"><FiSearch aria-hidden className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" /><input value={query} onChange={(event) => updateQuery(event.target.value)} autoFocus type="search" placeholder="Try iPhone, Sony, headphones..." aria-label="Search products" className="h-14 w-full rounded-xl border border-white/20 bg-white pl-12 pr-4 text-base text-[#0B1526] outline-none focus:ring-2 focus:ring-[#2563EB]" /></div><div className="mt-4 flex flex-wrap items-center gap-2"><span className="mr-1 text-xs text-slate-400">Try:</span>{suggestions.map((item) => <button key={item} type="button" onClick={() => updateQuery(item)} className="rounded-full border border-white/20 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-[#F5C518] hover:text-[#F5C518]">{item}</button>)}</div></div></section>
    <section className="mx-auto max-w-[1280px] px-6 py-10 sm:px-10 lg:px-10"><p aria-live="polite" className="text-sm text-slate-500">{query.trim() ? `${results.length} ${results.length === 1 ? "match" : "matches"} for “${query.trim()}”` : "Search by product, brand, category, or feature."}</p>
      {results.length ? <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{results.map((product) => <ProductCard key={product.slug} product={{ ...product, categoryTitle: getCategory(product.category)?.title }} />)}</div> : query.trim() ? <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center"><h2 className="text-xl font-semibold">No matches found.</h2><p className="mt-2 text-sm leading-relaxed text-slate-500">Try another search or ask us on WhatsApp.</p><div className="mt-5 flex justify-center gap-3"><Link to="/shop" className="rounded-lg bg-[#2563EB] px-5 py-3 text-sm font-medium text-white">Browse all</Link><Link to="/contact" className="rounded-lg border border-slate-200 px-5 py-3 text-sm font-medium">Get in touch</Link></div></div> : null}
    </section>
  </main>
}
