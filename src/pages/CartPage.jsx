import { useMemo, useState } from "react"
import { FiTrash2 } from "react-icons/fi"
import { FREE_DELIVERY_THRESHOLD, formatNaira, getCategory } from "../data/catalog.js"
import { useCart } from "../hooks/useCart.js"
import { ProductArtwork } from "../components/products/ProductArtwork.jsx"
import { Link } from "../components/common/StorefrontLink.jsx"
import { buildWhatsAppOrderUrl } from "../utils/storefront/whatsapp.js"
import { createUniqueKeys } from "../utils/uniqueKeys.js"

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
  const itemKeys = createUniqueKeys(items, ({ product }) => (
    product.productId || product.id || product._id || product.slug
  ), "cart-item")

  if (!items.length) return <main className="min-h-[65vh] bg-[#F8FAFC] px-3 py-20 sm:px-6"><div className="mx-auto max-w-xl rounded-none border border-slate-200 bg-white px-6 py-14 text-center"><h1 className="text-3xl font-semibold tracking-[-0.02em]">No products available yet.</h1><p className="mt-3 text-sm leading-relaxed text-slate-500">Your bag is empty while catalog data is unavailable.</p><Link to="/shop" className="mt-6 inline-flex rounded-none bg-[#2563EB] px-5 py-3 text-sm font-medium text-white">Browse products</Link></div></main>

  return <main className="min-h-[65vh] bg-[#F8FAFC]">
    <div className="mx-auto max-w-[1280px] px-3 py-12 sm:px-6 lg:px-8"><p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2563EB]">READY WHEN YOU ARE</p><div className="mt-2 flex flex-wrap items-end justify-between gap-4"><h1 className="text-4xl font-semibold leading-tight tracking-[-0.025em]">Your shopping bag</h1><button type="button" onClick={clearCart} className="text-sm font-medium text-slate-500 underline decoration-slate-300 underline-offset-4 hover:text-red-600">Clear bag</button></div>
      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1.4fr_.8fr]">
        <section aria-label="Items in your bag" className="space-y-3 sm:space-y-4">
          {items.map(({ product, quantity }, index) => <article key={itemKeys[index]} className="rounded-none border border-slate-200 bg-white p-3 sm:p-4">
            <div className="flex items-start gap-3 sm:gap-4">
              <Link to={`/product/${product.id}`} aria-label={`View ${product.name}`} className="relative block aspect-square h-24 w-24 shrink-0 overflow-hidden rounded-none sm:h-28 sm:w-28">
                <ProductArtwork product={product} imageClassName="block h-full w-full object-cover object-center" />
              </Link>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[10px] uppercase tracking-wide text-slate-500">{product.brand ? `${product.brand} · ` : ""}{getCategory(product.category)?.title || "Category pending"}</p>
                <Link to={`/product/${product.id}`} className="mt-1 line-clamp-2 break-words text-sm font-semibold leading-snug hover:text-[#2563EB] sm:text-base">{product.name}</Link>
                <p className={`mt-2 text-sm font-semibold ${product.price == null ? "" : "whitespace-nowrap tabular-nums"}`}>{formatNaira(product.price)}</p>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-100 pt-3 sm:mt-4">
              <div className="flex h-8 shrink-0 items-center rounded-none border border-slate-200">
                <button type="button" aria-label={`Decrease ${product.name} quantity`} onClick={() => updateQty(product.slug, quantity - 1)} className="grid h-8 w-8 place-items-center border-r border-slate-200 text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]">−</button>
                <span className="w-8 text-center text-sm tabular-nums">{quantity}</span>
                <button type="button" aria-label={`Increase ${product.name} quantity`} onClick={() => updateQty(product.slug, quantity + 1)} className="grid h-8 w-8 place-items-center border-l border-slate-200 text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]">+</button>
              </div>
              <div className="flex min-w-0 items-center gap-2">
                <span className={`whitespace-nowrap text-right text-xs font-semibold sm:text-sm ${product.price == null ? "" : "tabular-nums"}`}>{product.price == null ? "Ask price on WhatsApp" : formatNaira(product.price * quantity)}</span>
                <button type="button" aria-label={`Remove ${product.name} from bag`} onClick={() => removeItem(product.slug)} className="grid h-8 w-8 shrink-0 place-items-center rounded-none text-slate-400 hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"><FiTrash2 aria-hidden /></button>
              </div>
            </div>
          </article>)}
        </section>
        <aside className="rounded-none border border-slate-200 bg-white p-4 sm:p-6 lg:sticky lg:top-24">
          <h2 className="text-xl font-semibold tracking-[-0.02em]">Order summary</h2>
          <div className="mt-5 flex justify-between border-b border-slate-100 pb-4 text-sm"><span className="text-slate-500">Items subtotal</span><span className="text-right font-semibold">{subtotalLabel}</span></div>
          <p className={`mt-4 text-sm font-medium ${hasUnpricedItems || remaining ? "text-slate-600" : "text-emerald-700"}`}>{hasUnpricedItems ? "Delivery total confirmed on WhatsApp." : remaining ? `${formatNaira(remaining)} away from free delivery.` : "Free delivery unlocked!"}</p>
          <div className="mt-5 space-y-3">{customerFields.map(([name, label, type]) => <label key={name} className="block text-xs font-medium text-slate-600">{label}<input type={type} value={customer[name]} onChange={(event) => setCustomer((current) => ({ ...current, [name]: event.target.value }))} autoComplete={name === "name" ? "name" : name === "phone" ? "tel" : "off"} className="mt-1.5 h-10 w-full rounded-none border border-slate-200 px-3 text-sm text-[#0B1526] outline-none focus:ring-2 focus:ring-[#2563EB]" /></label>)}</div>
          <a href={orderUrl} target="_blank" rel="noopener noreferrer" className="mt-5 flex min-h-12 items-center justify-center rounded-none bg-[#25D366] px-4 text-center text-sm font-medium text-[#062913] hover:bg-[#20c35e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2">Send Order via WhatsApp</a>
          <p className="mt-3 text-center text-xs leading-relaxed text-slate-500">Orders are finalized directly with our team on WhatsApp—no card details needed here.</p>
        </aside>
      </div>
    </div>
  </main>
}
