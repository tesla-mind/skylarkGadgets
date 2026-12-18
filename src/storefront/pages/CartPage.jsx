import { useMemo, useState } from "react"
import { FiTrash2 } from "react-icons/fi"
import { FREE_DELIVERY_THRESHOLD, formatNaira, getCategory } from "../data/catalog.js"
import { useCart } from "../context/useCart.js"
import { ProductArtwork } from "../components/ProductArtwork.jsx"
import { Link } from "../components/StorefrontLink.jsx"
import { buildWhatsAppOrderUrl } from "../utils/whatsapp.js"

const customerFields = [
  ["name", "Full Name", "text"],
  ["phone", "Phone Number", "tel"],
  ["address", "Delivery City / Address", "text"],
  ["note", "Order Note", "text"],
]

export default function CartPage() {
  const { items, subtotal, hasUnpricedItems, updateQty, removeItem, clearCart } = useCart()
  const [customer, setCustomer] = useState({ name: "", phone: "", address: "", note: "" })
  const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal)
  const subtotalLabel = hasUnpricedItems
    ? subtotal > 0 ? `${formatNaira(subtotal)} (priced items only)` : "To be confirmed"
    : formatNaira(subtotal)
  const orderUrl = useMemo(() => buildWhatsAppOrderUrl({ items, customer }), [items, customer])

  if (!items.length) return <main className="min-h-[65vh] bg-[#F8FAFC] px-6 py-20"><div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center"><div className="text-4xl" aria-hidden>🛍</div><h1 className="mt-4 text-3xl font-semibold tracking-[-0.02em]">Your bag is taking a breather.</h1><p className="mt-3 text-sm leading-relaxed text-slate-500">Find something you love and it’ll be waiting here.</p><Link to="/shop" className="mt-6 inline-flex rounded-lg bg-[#2563EB] px-5 py-3 text-sm font-medium text-white">Browse the good stuff</Link></div></main>

  return <main className="min-h-[65vh] bg-[#F8FAFC]">
    <div className="mx-auto max-w-[1280px] px-6 py-12 sm:px-10 lg:px-10"><p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2563EB]">READY WHEN YOU ARE</p><div className="mt-2 flex flex-wrap items-end justify-between gap-4"><h1 className="text-4xl font-semibold leading-tight tracking-[-0.025em]">Your shopping bag</h1><button type="button" onClick={clearCart} className="text-sm font-medium text-slate-500 underline decoration-slate-300 underline-offset-4 hover:text-red-600">Clear bag</button></div>
      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1.4fr_.8fr]">
        <section aria-label="Items in your bag" className="space-y-4">
          {items.map(({ product, quantity }) => <article key={product.slug} className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:p-5">
            <Link to={`/product/${product.slug}`} className="grid h-28 w-full shrink-0 place-items-center rounded-xl sm:h-28 sm:w-32" style={{ backgroundColor: product.bg }}><ProductArtwork product={product} className="h-[80%] w-[80%]" /></Link>
            <div className="min-w-0 flex-1"><Link to={`/product/${product.slug}`} className="text-base font-semibold leading-snug hover:text-[#2563EB]">{product.name}</Link><p className="mt-1 text-xs text-slate-500">{getCategory(product.category)?.title || "Category pending"}</p><p className={`mt-2 text-sm font-semibold ${product.price == null ? "" : "tabular-nums"}`}>{formatNaira(product.price)}</p></div>
            <div className="flex items-center justify-between gap-5 sm:flex-col sm:items-end"><div className="flex h-9 items-center rounded-lg border border-slate-200"><button type="button" aria-label={`Decrease ${product.name} quantity`} onClick={() => updateQty(product.slug, quantity - 1)} className="h-full w-9 text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]">−</button><span className="w-8 text-center text-sm tabular-nums">{quantity}</span><button type="button" aria-label={`Increase ${product.name} quantity`} onClick={() => updateQty(product.slug, quantity + 1)} className="h-full w-9 text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]">+</button></div><div className="flex items-center gap-3"><span className={`text-sm font-semibold ${product.price == null ? "" : "tabular-nums"}`}>{product.price == null ? "Ask price on WhatsApp" : formatNaira(product.price * quantity)}</span><button type="button" aria-label={`Remove ${product.name} from bag`} onClick={() => removeItem(product.slug)} className="grid h-9 w-9 place-items-center rounded-full text-slate-400 hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"><FiTrash2 aria-hidden /></button></div></div>
          </article>)}
        </section>
        <aside className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="text-xl font-semibold tracking-[-0.02em]">Order summary</h2>
          <div className="mt-5 flex justify-between border-b border-slate-100 pb-4 text-sm"><span className="text-slate-500">Items subtotal</span><span className="text-right font-semibold">{subtotalLabel}</span></div>
          <p className={`mt-4 text-sm font-medium ${hasUnpricedItems || remaining ? "text-slate-600" : "text-emerald-700"}`}>{hasUnpricedItems ? "Delivery total confirmed on WhatsApp." : remaining ? `${formatNaira(remaining)} away from free delivery.` : "Free delivery unlocked!"}</p>
          <div className="mt-5 space-y-3">{customerFields.map(([name, label, type]) => <label key={name} className="block text-xs font-medium text-slate-600">{label}<input type={type} value={customer[name]} onChange={(event) => setCustomer((current) => ({ ...current, [name]: event.target.value }))} autoComplete={name === "name" ? "name" : name === "phone" ? "tel" : "off"} className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-[#0B1526] outline-none focus:ring-2 focus:ring-[#2563EB]" /></label>)}</div>
          <a href={orderUrl} target="_blank" rel="noopener noreferrer" className="mt-5 flex min-h-12 items-center justify-center rounded-lg bg-[#25D366] px-4 text-center text-sm font-medium text-[#062913] hover:bg-[#20c35e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2">Send Order via WhatsApp</a>
          <p className="mt-3 text-center text-xs leading-relaxed text-slate-500">Orders are finalized directly with our team on WhatsApp—no card details needed here.</p>
        </aside>
      </div>
    </div>
  </main>
}
