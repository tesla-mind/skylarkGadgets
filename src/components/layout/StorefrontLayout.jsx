import { Outlet } from "react-router-dom"
import { Link } from "../common/StorefrontLink.jsx"
import { useCart } from "../../hooks/useCart.js"
import Navbar from "../Navbar.jsx"
import Footer from "../Footer.jsx"

export default function StorefrontLayout() {
  const { toast, dismissToast } = useCart()

  return (
    <div className="min-h-screen font-['Poppins',system-ui,-apple-system,'Segoe_UI',Roboto,sans-serif] antialiased" style={{ backgroundColor: "var(--bg)", color: "var(--text)" }}>
      <div className="h-8 bg-[#060D17] text-[11px] text-white">
        <div className="mx-auto grid h-full max-w-[1280px] grid-cols-1 items-center px-4 sm:grid-cols-2 sm:px-6 lg:px-10">
          <span className="text-center sm:text-left">Made for your next big leap</span>
          <Link to="/shop" className="hidden justify-self-end text-sm font-medium transition hover:text-[#F5C518] sm:block">Explore the collection →</Link>
        </div>
      </div>
      <Navbar />
      <Outlet />
      <Footer />
      {toast && <div role="status" className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#0B1526] px-5 py-3 text-xs font-semibold text-white shadow-xl"><span>{toast}</span><button type="button" onClick={dismissToast} aria-label="Dismiss notification" className="ml-3 text-slate-300 hover:text-white">×</button></div>}
    </div>
  )
}

