import { Link } from "./common/StorefrontLink.jsx"
import { STORE_LOCATION } from "../data/catalog.js"
import { buildWhatsAppInquiryUrl } from "../utils/storefront/whatsapp.js"

function FooterLink({ label, to }) {
  if (!to) return <span className="block text-sm leading-relaxed text-[var(--muted)]">{label}</span>
  if (to === "whatsapp") return <a href={buildWhatsAppInquiryUrl("Hello SkyLarksPlace, I'd like to place an order.")} target="_blank" rel="noopener noreferrer" className="block text-sm leading-relaxed text-[var(--muted)] transition hover:text-white">{label}</a>
  return <Link to={to} className="block text-sm leading-relaxed text-[var(--muted)] transition hover:text-white">{label}</Link>
}

export default function Footer() {
  return (
    <footer className="bg-[var(--brand-bg)] text-[var(--brand-muted)]">
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 px-6 py-12 sm:grid-cols-2 sm:px-10 lg:grid-cols-5">
        <div>
          <Link to="/" className="text-xl font-bold tracking-[-0.03em] text-white">SkyLarksPlace.</Link>
          <p className="mt-3 text-sm font-normal leading-relaxed text-[var(--muted)]">Good tech. Good energy.</p>
          <p className="mt-1 text-sm font-normal leading-relaxed text-[var(--muted)]">A better way to find your next favourite.</p>
         
        
        </div>
          <div>
            <h1 className="text-sm font-semibold text-white mt-1">Social media </h1>
            <p className="mt-1 text-sm text-slate-400">Data not available yet.</p>
          </div>
          <div>
            <h1 className="text-sm font-semibold text-white mt-1">Call</h1>
            <ul className="mt-1 space-y-1">
              <li><a href="tel:09030084125" className="text-sm leading-relaxed text-slate-400 transition hover:text-white">0903 008 4125</a></li>
            </ul>
          </div>
        <div><h2 className="text-sm font-semibold text-white">Explore</h2><ul className="mt-4 space-y-2">{[["Shop all", "/shop"], ["Phones", "/shop/phones"], ["Games", "/shop/games"], ["Gaming consoles", "/shop/gaming-consoles"]].map(([label, to]) => <li key={to}><FooterLink label={label} to={to} /></li>)}</ul></div>
       
        <div><h2 className="text-sm font-semibold text-white">Good to know</h2><ul className="mt-4 space-y-2"><li><FooterLink label="Instant WhatsApp ordering" to="whatsapp" /></li><li><FooterLink label="Nationwide delivery" /></li><li><FooterLink label="Genuine products" to="/genuine-products" /></li></ul></div>
      </div>
      <div className="mx-auto flex min-h-16 max-w-[1280px] flex-col items-center justify-between gap-2 border-t border-white/10 px-6 py-4 text-xs text-[var(--muted)] sm:flex-row sm:px-10"><span>© 2026 SkyLarksPlace. Made for the curious.</span><span>{STORE_LOCATION}</span></div>
    </footer>
  )
}
