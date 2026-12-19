import { useEffect, useState } from "react"
import { FiMenu, FiSearch, FiShoppingBag, FiX } from "react-icons/fi"
import { FaWhatsapp } from "react-icons/fa"
import { Link } from "./StorefrontLink.jsx"
import { useCart } from "../context/useCart.js"
import { STORE_LOCATION } from "../data/catalog.js"
import { buildWhatsAppInquiryUrl } from "../utils/whatsapp.js"
import { useLocation } from "../context/locationContext.js"

const mainLinks = [
  ["Home", "/"],
  ["Shop all", "/shop"],
  ["Phones", "/shop/phones"],
  ["Laptops", "/shop/laptops"],
  ["Games", "/shop/games"],
  ["Audio", "/shop/audio"],
]

function FooterLink({ label, to }) {
  if (!to) return <span className="block text-sm leading-relaxed text-slate-400">{label}</span>
  if (to === "whatsapp") return <a href={buildWhatsAppInquiryUrl("Hello SkyLarksPlace, I'd like to place an order.")} target="_blank" rel="noopener noreferrer" className="block text-sm leading-relaxed text-slate-400 transition hover:text-white">{label}</a>
  return <Link to={to} className="block text-sm leading-relaxed text-slate-400 transition hover:text-white">{label}</Link>
}

export default function StorefrontLayout({ children }) {
  const { itemCount, toast, dismissToast } = useCart()
  const location = useLocation()
  const [menuLocation, setMenuLocation] = useState(null)
  const menuOpen = menuLocation === location
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchValue, setSearchValue] = useState(new URLSearchParams(location.search).get("q") || "")

  useEffect(() => {
    if (!menuOpen) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [menuOpen])

  useEffect(() => {
    if (!menuOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key === "Escape") setMenuLocation(null)
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [menuOpen])

  return (
    <div className="min-h-screen bg-white font-['Poppins',system-ui,-apple-system,'Segoe_UI',Roboto,sans-serif] text-[#0B1526] antialiased">
      <div className="h-8 bg-[#060D17] text-[11px] text-white">
        <div className="mx-auto grid h-full max-w-[1280px] grid-cols-1 items-center px-4 sm:grid-cols-3 sm:px-6 lg:px-10">
          <span className="hidden sm:block">Made for your next big leap</span>
          <span className="text-center">Free delivery on orders over ₦250,000</span>
          <Link to="/shop" className="hidden justify-self-end text-sm font-medium transition hover:text-[#F5C518] sm:block">Explore the collection →</Link>
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-[72px] max-w-[1280px] items-center gap-4 px-4 sm:px-6 lg:px-10">
          <Link to="/" className="shrink-0 text-xl font-bold tracking-[-0.03em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]">SkyLarksPlace.</Link>
          <nav aria-label="Primary navigation" className="mx-auto hidden items-center gap-4 lg:flex lg:gap-5 xl:gap-7">
            {mainLinks.map(([label, to]) => <Link key={to} to={to} aria-current={location.pathname === to ? "page" : undefined} className={`whitespace-nowrap text-sm font-medium transition hover:text-[#2563EB] ${location.pathname === to ? "text-[#2563EB]" : "text-[#0B1526]"}`}>{label}</Link>)}
            <a href={buildWhatsAppInquiryUrl("Hello SkyLarksPlace, I'd like to place an order.")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-medium transition hover:text-[#25D366]"><FaWhatsapp aria-hidden className="text-[#25D366]" />Order via WhatsApp</a>
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <button type="button" onClick={() => setSearchOpen((open) => !open)} aria-label={searchOpen ? "Close search" : "Open search"} className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"><FiSearch aria-hidden className="h-5 w-5" /></button>
            <Link to="/cart" aria-label={`Shopping bag, ${itemCount} items`} className="relative grid h-10 w-10 place-items-center rounded-full transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]">
              <FiShoppingBag aria-hidden className="h-5 w-5" /><span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-[#2563EB] px-1 text-[10px] font-bold text-white" data-testid="cart-count">{itemCount}</span>
            </Link>
            <button type="button" onClick={() => setMenuLocation(menuOpen ? null : location)} aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} aria-controls="mobile-nav-drawer" className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] lg:hidden">{menuOpen ? <FiX aria-hidden /> : <FiMenu aria-hidden />}</button>
          </div>
        </div>
        {searchOpen && <form action="/search" method="get" className="border-t border-slate-100 px-4 py-3 sm:px-6 lg:px-10"><div className="relative mx-auto max-w-[1280px]"><FiSearch aria-hidden className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input name="q" value={searchValue} onChange={(event) => setSearchValue(event.target.value)} placeholder="Search the good stuff..." aria-label="Search products" className="h-11 w-full rounded-full border border-slate-200 pl-11 pr-4 text-sm outline-none focus:ring-2 focus:ring-[#2563EB]" /></div></form>}
      </header>
      <button
        type="button"
        aria-label="Close navigation menu"
        aria-hidden={!menuOpen}
        inert={!menuOpen || undefined}
        tabIndex={menuOpen ? 0 : -1}
        onClick={() => setMenuLocation(null)}
        className={`fixed inset-0 z-40 bg-[#0B1526]/45 backdrop-blur-sm transition-opacity duration-300 ease-out motion-reduce:transition-none lg:hidden ${menuOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <nav
        id="mobile-nav-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        aria-hidden={!menuOpen}
        inert={!menuOpen || undefined}
        className={`fixed inset-y-0 left-0 z-50 flex w-[82vw] max-w-[320px] flex-col rounded-none border-r border-slate-200 bg-white shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none lg:hidden ${menuOpen ? "pointer-events-auto translate-x-0" : "pointer-events-none -translate-x-full"}`}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-5 pt-[calc(env(safe-area-inset-top)+1.25rem)]">
          <Link to="/" onClick={() => setMenuLocation(null)} className="text-xl font-bold tracking-[-0.03em]">SkyLarksPlace.</Link>
          <button type="button" onClick={() => setMenuLocation(null)} aria-label="Close navigation menu" className="grid h-10 w-10 place-items-center rounded-none border border-slate-200 transition-colors hover:border-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"><FiX aria-hidden /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-3">
          {[...mainLinks, ["Search", "/search"]].map(([label, to]) => {
            const active = to === "/" ? location.pathname === "/" : location.pathname === to || (to !== "/shop" && location.pathname.startsWith(`${to}/`))
            return <Link key={to} to={to} onClick={() => setMenuLocation(null)} aria-current={active ? "page" : undefined} className={`block border-b border-slate-100 px-3 py-4 text-sm font-medium transition-colors ${active ? "text-[#2563EB]" : "text-[#0B1526] hover:text-[#2563EB]"}`}>{label}</Link>
          })}
          <Link to="/cart" onClick={() => setMenuLocation(null)} aria-current={location.pathname === "/cart" ? "page" : undefined} className={`flex items-center justify-between border-b border-slate-100 px-3 py-4 text-sm font-medium transition-colors ${location.pathname === "/cart" ? "text-[#2563EB]" : "text-[#0B1526] hover:text-[#2563EB]"}`}>
            <span className="flex items-center gap-3"><FiShoppingBag aria-hidden />Your bag</span>
            <span className="grid h-6 min-w-6 place-items-center bg-[#2563EB] px-1 text-[10px] font-bold text-white" data-testid="cart-count">{itemCount}</span>
          </Link>
        </div>
        <div className="px-4 pb-[env(safe-area-inset-bottom)]">
          <a href={buildWhatsAppInquiryUrl("Hello SkyLarksPlace, I'd like to place an order.")} target="_blank" rel="noopener noreferrer" onClick={() => setMenuLocation(null)} className="mb-4 flex min-h-12 items-center justify-center gap-2 bg-[#25D366] px-4 text-sm font-semibold text-[#062913] transition-colors hover:bg-[#20c35e]"><FaWhatsapp aria-hidden />Order via WhatsApp</a>
        </div>
      </nav>
      {children}
      <footer className="bg-[#0B1526] text-slate-300">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 px-6 py-12 sm:grid-cols-2 sm:px-10 lg:grid-cols-4">
          <div><Link to="/" className="text-xl font-bold tracking-[-0.03em] text-white">SkyLarksPlace.</Link><p className="mt-3 text-sm font-normal leading-relaxed text-slate-400">Good tech. Good energy.</p><p className="mt-1 text-sm font-normal leading-relaxed text-slate-400">A better way to find your next favourite.</p></div>
          <div><h2 className="text-sm font-semibold text-white">Explore</h2><ul className="mt-4 space-y-2">{[["Shop all", "/shop"], ["Phones", "/shop/phones"], ["Games", "/shop/games"], ["Gaming consoles", "/shop/gaming-consoles"]].map(([label, to]) => <li key={to}><FooterLink label={label} to={to} /></li>)}</ul></div>
          <div><h2 className="text-sm font-semibold text-white">Here to help</h2><ul className="mt-4 space-y-2"><li><FooterLink label="Order via WhatsApp" to="whatsapp" /></li><li><FooterLink label="Shopping cart" to="/cart" /></li><li><FooterLink label="Get in touch" to="/contact" /></li></ul></div>
          <div><h2 className="text-sm font-semibold text-white">Good to know</h2><ul className="mt-4 space-y-2"><li><FooterLink label="Instant WhatsApp ordering" to="whatsapp" /></li><li><FooterLink label="Nationwide delivery" /></li><li><FooterLink label="Genuine products" to="/genuine-products" /></li></ul></div>
        </div>
        <div className="mx-auto flex min-h-16 max-w-[1280px] flex-col items-center justify-between gap-2 border-t border-white/10 px-6 py-4 text-xs text-slate-500 sm:flex-row sm:px-10"><span>© 2026 SkyLarksPlace. Made for the curious.</span><span>{STORE_LOCATION}</span></div>
      </footer>
      {toast && <div role="status" className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#0B1526] px-5 py-3 text-xs font-semibold text-white shadow-xl"><span>{toast}</span><button type="button" onClick={dismissToast} aria-label="Dismiss notification" className="ml-3 text-slate-300 hover:text-white">×</button></div>}
    </div>
  )
}

StorefrontLayout.propTypes = { children: (props, propName, componentName) => props[propName] === undefined ? new Error(`${componentName} requires children`) : null }
