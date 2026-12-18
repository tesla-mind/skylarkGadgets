import { useEffect, useMemo, useState } from "react"
import { CartProvider } from "./context/CartContext.jsx"
import { LocationContext } from "./context/locationContext.js"
import StorefrontLayout from "./components/StorefrontLayout.jsx"
import { Link } from "./components/StorefrontLink.jsx"
import HomePage from "./pages/HomePage.jsx"
import ShopPage from "./pages/ShopPage.jsx"
import ProductDetailPage from "./pages/ProductDetailPage.jsx"
import SearchPage from "./pages/SearchPage.jsx"
import CartPage from "./pages/CartPage.jsx"
import ContactPage from "./pages/ContactPage.jsx"
import GenuineProductsPage from "./pages/GenuineProductsPage.jsx"

function getLocation() {
  const pathname = window.location.pathname.replace(/\/+$/, "") || "/"
  return { pathname, search: window.location.search }
}

function resolvePage(pathname, search) {
  if (pathname === "/") return <HomePage />
  if (pathname === "/shop" || /^\/shop\/[^/]+\/?$/.test(pathname)) {
    const category = pathname.replace(/^\/shop\/?/, "").replace(/\/$/, "")
    return <ShopPage categorySlug={category || null} />
  }
  const productMatch = pathname.match(/^\/product\/([^/]+)\/?$/)
  if (productMatch) return <ProductDetailPage slug={decodeURIComponent(productMatch[1])} />
  if (pathname === "/search") return <SearchPage key={search} />
  if (pathname === "/cart") return <CartPage />
  if (pathname === "/contact") return <ContactPage />
  if (pathname === "/genuine-products") return <GenuineProductsPage />
  return <NotFoundPage />
}

function NotFoundPage() {
  return <main className="mx-auto max-w-3xl px-6 py-24 text-center"><p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2563EB]">PAGE NOT FOUND</p><h1 className="mt-4 text-4xl font-semibold tracking-[-0.02em]">That page wandered off.</h1><p className="mt-3 text-sm leading-relaxed text-slate-600">Let’s get you back to the good stuff.</p><Link to="/" className="mt-7 inline-flex rounded-lg bg-[#2563EB] px-5 py-3 text-sm font-medium text-white">Back to home</Link></main>
}

export default function StorefrontRouter() {
  const [location, setLocation] = useState(getLocation)

  useEffect(() => {
    const onPopState = () => setLocation(getLocation())
    const onClick = (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const anchor = event.target.closest("a")
      if (!anchor || anchor.target || anchor.hasAttribute("download")) return
      const destination = new URL(anchor.href, window.location.href)
      if (destination.origin !== window.location.origin || !destination.pathname.startsWith("/")) return
      if (destination.pathname === window.location.pathname && destination.search === window.location.search && destination.hash) return
      event.preventDefault()
      window.history.pushState(window.history.state, "", `${destination.pathname}${destination.search}${destination.hash}`)
      setLocation(getLocation())
      window.scrollTo(0, 0)
    }
    window.addEventListener("popstate", onPopState)
    document.addEventListener("click", onClick)
    return () => {
      window.removeEventListener("popstate", onPopState)
      document.removeEventListener("click", onClick)
    }
  }, [])

  const page = useMemo(() => resolvePage(location.pathname, location.search), [location.pathname, location.search])
  return (
    <LocationContext.Provider value={location}>
      <CartProvider><StorefrontLayout>{page}</StorefrontLayout></CartProvider>
    </LocationContext.Provider>
  )
}
