import { Outlet } from "react-router-dom"
import { Link } from "../common/StorefrontLink.jsx"
import { useCart } from "../../hooks/useCart.js"
import Navbar from "../Navbar.jsx"
import Footer from "../Footer.jsx"

export default function StorefrontLayout() {
  const { toast, toastVisible, dismissToast } = useCart()

  return (
    <div className="min-h-screen bg-[var(--bg)] font-['Poppins',system-ui,-apple-system,'Segoe_UI',Roboto,sans-serif] text-[var(--text)] antialiased">
      <div className="h-8 bg-[var(--brand-bg)] text-[11px] text-[var(--brand-text)]">
        <div className="mx-auto grid h-full max-w-[1280px] grid-cols-1 items-center px-4 sm:grid-cols-3 sm:px-6 lg:px-10">
          <span className="hidden sm:block">Made for your next big leap</span>
          <span aria-hidden="true" />
          <Link to="/shop" className="hidden justify-self-end text-sm font-medium transition hover:text-[var(--amber)] sm:block">Explore the collection →</Link>
        </div>
      </div>
      <Navbar />
      <Outlet />
      <Footer />
      {toast && <div role="status" className={`fixed right-4 top-[calc(env(safe-area-inset-top)+6rem)] z-[100] flex max-w-[calc(100vw-2rem)] items-center rounded-full bg-[var(--brand-bg)] px-5 py-3 text-xs font-semibold text-[var(--brand-text)] shadow-xl transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none sm:right-6 ${toastVisible ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0 pointer-events-none"}`}><span>{toast}</span><button type="button" onClick={dismissToast} aria-label="Dismiss notification" className="ml-3 shrink-0 text-[var(--brand-muted)] hover:text-white">×</button></div>}
    </div>
  )
}

