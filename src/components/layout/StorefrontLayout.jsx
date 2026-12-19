import { Outlet } from "react-router-dom"
import { Link } from "../common/StorefrontLink.jsx"
import { useCart } from "../../hooks/useCart.js"
import { STORE_LOCATION } from "../../data/catalog.js"
import { buildWhatsAppInquiryUrl } from "../../utils/storefront/whatsapp.js"
import Navbar from "../Navbar.jsx"

function FooterLink({ label, to }) {
  if (!to) return <span className="block text-sm leading-relaxed text-slate-400">{label}</span>
  if (to === "whatsapp") return <a href={buildWhatsAppInquiryUrl("Hello SkyLarksPlace, I'd like to place an order.")} target="_blank" rel="noopener noreferrer" className="block text-sm leading-relaxed text-slate-400 transition hover:text-white">{label}</a>
  return <Link to={to} className="block text-sm leading-relaxed text-slate-400 transition hover:text-white">{label}</Link>
}

export default function StorefrontLayout() {
  const { toast, dismissToast } = useCart()

  return (
    <div className="min-h-screen bg-white font-['Poppins',system-ui,-apple-system,'Segoe_UI',Roboto,sans-serif] text-[#0B1526] antialiased">
      <div className="h-8 bg-[#060D17] text-[11px] text-white">
        <div className="mx-auto grid h-full max-w-[1280px] grid-cols-1 items-center px-4 sm:grid-cols-3 sm:px-6 lg:px-10">
          <span className="hidden sm:block">Made for your next big leap</span>
          <span className="text-center">Free delivery on orders over ₦250,000</span>
          <Link to="/shop" className="hidden justify-self-end text-sm font-medium transition hover:text-[#F5C518] sm:block">Explore the collection →</Link>
        </div>
      </div>
      <Navbar />
      <Outlet />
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

