import { useMemo } from "react"
import { FiSearch } from "react-icons/fi"
import { useLocation, useNavigate } from "react-router-dom"
import { getProductSearchText, PRODUCTS } from "../data/catalog.js"
import ProductCard from "../components/products/ProductCard.jsx"
import { Link } from "../components/common/StorefrontLink.jsx"

const suggestions = ["iPhone", "PS5", "Sony", "MacBook"]

function normalizeSearchText(value) {
  return String(value ?? "").toLowerCase().trim().replace(/\s+/g, " ")
}

function getTokenVariants(token) {
  const variants = new Set([token])
  if (token.length <= 3) return variants

  if (token.endsWith("ies") && token.length > 4) {
    variants.add(`${token.slice(0, -3)}y`)
  } else if (/(ch|sh|ss|x|z)es$/.test(token) && token.length > 4) {
    variants.add(token.slice(0, -2))
  } else if (token.endsWith("s") && !token.endsWith("ss") && token.length > 3) {
    variants.add(token.slice(0, -1))
  }

  return variants
}

function getSearchableText(product) {
  const tags = Array.isArray(product.tags) ? product.tags : []
  const filterTags = Array.isArray(product.filterTags) ? product.filterTags : []

  return normalizeSearchText([
    getProductSearchText(product),
    product.category,
    product.slug,
    product.description,
    ...tags,
    ...filterTags,
  ].filter(Boolean).join(" "))
}

function matchesSearchToken(searchableText, token) {
  const variants = getTokenVariants(token)
  if (token === "ps5") variants.add("playstation")

  const words = searchableText.split(" ")
  return [...variants].some((variant) => {
    if (token.length <= 3 && variant === token) return words.includes(token)
    if (searchableText.includes(variant)) return true
    return words.some((word) => getTokenVariants(word).has(variant))
  })
}

function matchesSearchQuery(product, query) {
  const tokens = normalizeSearchText(query).split(" ").filter(Boolean)
  if (!tokens.length) return false

  const searchableText = getSearchableText(product)
  return tokens.every((token) => matchesSearchToken(searchableText, token))
}

export default function SearchPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const query = new URLSearchParams(location.search).get("q") || ""

  const results = useMemo(() => {
    return PRODUCTS.filter((product) => matchesSearchQuery(product, query))
  }, [query])

  const updateQuery = (value) => {
    const search = value ? `?q=${encodeURIComponent(value)}` : ""
    navigate({ pathname: "/search", search }, { replace: true })
  }

  return <main className="min-h-[65vh] bg-[#F8FAFC]">
    <section className="bg-[#0B1526] text-white"><div className="mx-auto max-w-[1280px] px-3 py-12 sm:px-6 lg:px-8"><p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F5C518]">FIND YOUR THING</p><h1 className="mt-3 text-4xl font-normal leading-tight tracking-[-0.025em] sm:text-3xl">Search the good stuff.</h1><div className="relative mt-7 max-w-2xl"><FiSearch aria-hidden className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={query} onChange={(event) => updateQuery(event.target.value)} autoFocus type="search" placeholder="Try iPhone, Sony, headphones..." aria-label="Search products" className="min-h-10 w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-9 text-sm text-[#0B1526] outline-none focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/40 sm:py-2.5" /></div><div className="mt-4 flex flex-wrap items-center gap-2"><span className="mr-1 text-xs text-slate-400">Try:</span>{suggestions.map((item) => <button key={item} type="button" onClick={() => updateQuery(item)} className="rounded-full border border-white/20 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-[#F5C518] hover:text-[#F5C518]">{item}</button>)}</div></div></section>
    <section className="mx-auto max-w-[1280px] px-3 py-10 sm:px-6 lg:px-8"><p aria-live="polite" className="text-sm text-slate-500">{query.trim() ? `${results.length} ${results.length === 1 ? "match" : "matches"} for “${query.trim()}”` : "Search by product, brand, category, or feature."}</p>
      {results.length ? <div className="mt-6 grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">{results.map((product) => <ProductCard key={product.slug} product={product} />)}</div> : query.trim() ? <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center"><h2 className="text-xl font-semibold">No matches found.</h2><p className="mt-2 text-sm leading-relaxed text-slate-500">Try another search or ask us on WhatsApp.</p><div className="mt-5 flex justify-center gap-3"><Link to="/shop" className="rounded-lg bg-[#2563EB] px-5 py-3 text-sm font-medium text-white">Browse all</Link><Link to="/contact" className="rounded-lg border border-slate-200 px-5 py-3 text-sm font-medium">Get in touch</Link></div></div> : null}
    </section>
  </main>
}
