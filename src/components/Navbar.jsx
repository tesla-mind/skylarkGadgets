import { useEffect, useState } from "react"
import { FiMenu, FiSearch, FiShoppingBag, FiX } from "react-icons/fi"
// import { FaWhatsapp } from "react-icons/fa"
import { NavLink, useLocation } from "react-router-dom"
import { Link } from "./common/StorefrontLink.jsx"
import ThemeSelector from "./common/ThemeSelector.jsx"
import { useCart } from "../hooks/useCart.js"
// import { buildWhatsAppInquiryUrl } from "../utils/storefront/whatsapp.js"

const mainLinks = [
  ["Home", "/"],
  ["Shop all", "/shop"],
  ["Phones", "/shop/phones"],
  ["Laptops", "/shop/laptops"],
  ["Games", "/shop/games"],
  ["Audio", "/shop/audio"],
]

function Brand({ logoFailed, onLogoError }) {
  return (
    <Link to="/" aria-label="SkyLarksPlace home" className="inline-flex h-full shrink-0 items-center">
      {logoFailed ? (
        <span className="inline-flex items-center gap-2 whitespace-nowrap text-sm font-bold tracking-tight text-[#0B1526]">
          <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-lg bg-[#1456F0] text-white">S</span>
          SkyLarksPlace
        </span>
      ) : (
        <img
          src="/SkylarkLogo2.svg"
          alt=""
          onError={onLogoError}
          draggable="false"
          className="h-8 w-auto shrink-0 select-none object-contain dark:brightness-110 sm:h-9"
        />
      )}
    </Link>
  )
}

export default function Navbar() {
  const { itemCount } = useCart()
  const location = useLocation()
  const [menuLocation, setMenuLocation] = useState(null)
  const [logoFailed, setLogoFailed] = useState(false)
  const menuOpen = menuLocation === location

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
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-[72px] max-w-[1280px] items-center gap-4 px-4 sm:px-6 lg:px-10">
          <Brand logoFailed={logoFailed} onLogoError={() => setLogoFailed(true)} />
          <nav aria-label="Primary navigation" className="mx-auto hidden items-center gap-4 lg:flex lg:gap-5 xl:gap-7">
            {mainLinks.map(([label, to]) => <NavLink key={to} to={to} end className={({ isActive }) => `whitespace-nowrap text-sm font-medium transition hover:text-[#2563EB] ${isActive ? "text-[#2563EB]" : "text-[#0B1526]"}`}>{label}</NavLink>)}
            {/* <a href={buildWhatsAppInquiryUrl("Hello SkyLarksPlace, I'd like to place an order.")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-medium transition hover:text-[#25D366]"><FaWhatsapp aria-hidden className="text-[#25D366]" />Order via WhatsApp</a> */}
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <ThemeSelector className="hidden w-28 sm:block" />
            <Link to="/search" aria-label="Search products" className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"><FiSearch aria-hidden className="h-5 w-5" /></Link>
            <Link to="/cart" aria-label={`Shopping bag, ${itemCount} items`} className="relative grid h-10 w-10 place-items-center rounded-full transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]">
              <FiShoppingBag aria-hidden className="h-5 w-5" /><span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-[#2563EB] px-1 text-[10px] font-bold text-white" data-testid="cart-count">{itemCount}</span>
            </Link>
            <button type="button" onClick={() => setMenuLocation(menuOpen ? null : location)} aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} aria-controls="mobile-nav-drawer" className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] lg:hidden">{menuOpen ? <FiX aria-hidden /> : <FiMenu aria-hidden />}</button>
          </div>
        </div>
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
          <Brand logoFailed={logoFailed} onLogoError={() => setLogoFailed(true)} />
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
        <div className="border-t border-slate-200 px-5 py-4">
          <label className="mb-2 block text-xs font-semibold text-slate-500">Theme</label>
          <ThemeSelector className="w-full" />
        </div>
        {/* <div className="px-4 pb-[env(safe-area-inset-bottom)]">
          <a href={buildWhatsAppInquiryUrl("Hello SkyLarksPlace, I'd like to place an order.")} target="_blank" rel="noopener noreferrer" onClick={() => setMenuLocation(null)} className="mb-4 flex min-h-12 items-center justify-center gap-2 bg-[#25D366] px-4 text-sm font-semibold text-[#062913] transition-colors hover:bg-[#20c35e]"><FaWhatsapp aria-hidden />Order via WhatsApp</a>
        </div> */}
      </nav>
    </>
  )
}
