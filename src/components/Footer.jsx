import { Link } from "./common/StorefrontLink.jsx"
import { STORE_LOCATION } from "../data/catalog.js"
import { buildWhatsAppInquiryUrl } from "../utils/storefront/whatsapp.js"

function FooterLink({ label, to }) {
  if (!to) return <span className="block text-sm leading-relaxed text-[var(--muted)]">{label}</span>
  if (to === "whatsapp") return <a href={buildWhatsAppInquiryUrl("Hello SkyLarksPlace, I'd like to place an order.")} target="_blank" rel="noopener noreferrer" className="block text-sm leading-relaxed text-[var(--muted)] transition hover:text-[var(--text)]">{label}</a>
  return <Link to={to} className="block text-sm leading-relaxed text-[var(--muted)] transition hover:text-[var(--text)]">{label}</Link>
}

export default function Footer() {
  return (
    <footer className="border-t" style={{ backgroundColor: "var(--surface)", borderColor: "var(--line)", color: "var(--text)" }}>
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 px-6 py-12 sm:grid-cols-2 sm:px-10 lg:grid-cols-5">
        <div>
          <Link to="/" className="text-xl font-bold tracking-[-0.03em] text-[var(--text)]">SkyLarksPlace.</Link>
          <p className="mt-3 text-sm font-normal leading-relaxed text-[var(--muted)]">Good tech. Good energy.</p>
          <p className="mt-1 text-sm font-normal leading-relaxed text-[var(--muted)]">A better way to find your next favourite.</p>
         
        
        </div>
        <div>
          <h2 className="mt-1 text-sm font-semibold text-[var(--text)]">Social media</h2>
          <ul className="mt-1 space-y-1">
            <li><a href="https://instagram.com/skylarksplace" target="_blank" rel="noopener noreferrer" className="text-blue-500 text-sm leading-relaxed text-[var(--muted)] transition hover:text-blue-300">Instagram @skylarksplace</a></li>
            <li><a href="https://x.com/SkylarksPlace" target="_blank" rel="noopener noreferrer" className="text-blue-500 text-sm leading-relaxed text-[var(--muted)] transition hover:text-blue-300">X @SkylarksPlace</a></li>
            <li><a href="https://www.tiktok.com/@skylarksplace" target="_blank" rel="noopener noreferrer" className="text-blue-500 text-sm leading-relaxed text-[var(--muted)] transition hover:text-blue-300">tiktok @skylarksplace</a></li>
          </ul>
        </div>
        <div>
          <h2 className="mt-1 text-sm font-semibold text-[var(--text)]">Call</h2>
          <ul className="mt-1 space-y-1">
            <li><a href="tel:09030084125" className="text-sm leading-relaxed text-[var(--muted)] transition hover:text-[var(--text)]">0903 008 4125</a></li>
            <li><a href="tel:09013747768" className="text-sm leading-relaxed text-[var(--muted)] transition hover:text-[var(--text)]">0901 374 7768</a></li>
          </ul>
        </div>
        <div><h2 className="text-sm font-semibold text-[var(--text)]">Explore</h2><ul className="mt-4 space-y-2">{[["Shop all", "/shop"], ["Phones", "/shop/phones"], ["Games", "/shop/games"], ["Gaming consoles", "/shop/gaming-consoles"]].map(([label, to]) => <li key={to}><FooterLink label={label} to={to} /></li>)}</ul></div>
       
        <div><h2 className="text-sm font-semibold text-[var(--text)]">Good to know</h2><ul className="mt-4 space-y-2"><li><FooterLink label="Instant WhatsApp ordering" to="whatsapp" /></li><li><FooterLink label="Nationwide delivery" /></li><li><FooterLink label="Genuine products" to="/genuine-products" /></li></ul></div>
      </div>
      <div className="mx-auto flex min-h-16 max-w-[1280px] flex-col items-center justify-between gap-2 border-t px-6 py-4 text-xs text-[var(--muted)] sm:flex-row sm:px-10" style={{ borderColor: "var(--line)" }}><span>© {new Date().getFullYear()} SkyLarksPlace. Made for the curious.</span><span>{STORE_LOCATION}</span></div>
    </footer>
  )
}
