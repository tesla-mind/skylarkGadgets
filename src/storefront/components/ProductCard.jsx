import PropTypes from "prop-types"
import { Link } from "./StorefrontLink.jsx"
import { useCart } from "../context/useCart.js"
import { formatNaira, getCategory } from "../data/catalog.js"
import { ProductArtwork } from "./ProductArtwork.jsx"

export default function ProductCard({ product, variant = "light" }) {
  const { addItem } = useCart()
  const dark = variant === "dark"
  const categoryTitle = product.categoryTitle || getCategory(product.category)?.title || "Category pending"
  return (
    <article data-testid="product-card" className={`min-w-0 overflow-hidden ${dark ? "text-white" : "rounded-2xl border border-slate-200 bg-white p-3 transition hover:-translate-y-1 hover:shadow-lg"}`}>
      <Link to={`/product/${product.slug}`} className={`relative grid place-items-center overflow-hidden ${dark ? "aspect-[1.22] rounded-lg" : "h-[180px] rounded-xl"}`} style={{ backgroundColor: product.bg }}>
        {!dark && product.badge && <span className="absolute left-3 top-3 rounded-full bg-[#2563EB] px-2.5 py-1 text-[9px] font-semibold text-white">{product.badge}</span>}
        <ProductArtwork product={product} className="h-[84%] w-[84%]" />
      </Link>
      {dark ? (
        <>
          <p className="mt-2 text-[8px] font-semibold tracking-[.12em] text-slate-400">{product.brand}</p>
          <Link to={`/product/${product.slug}`} className="mt-0.5 block truncate text-[11px] font-semibold leading-snug text-white sm:text-xs">{product.name}</Link>
          <div className="mt-1 flex items-center justify-between gap-1">
            <span className={`${product.price == null ? "max-w-[92px] whitespace-normal text-[9px] leading-tight" : "whitespace-nowrap text-[10px] tabular-nums sm:text-xs"} font-semibold text-white`}>{formatNaira(product.price)}</span>
            <button type="button" onClick={() => addItem(product)} aria-label={`Add ${product.name} to bag`} className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white text-lg leading-none text-[#0B1526] transition hover:bg-[#F5C518] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]">+</button>
          </div>
        </>
      ) : (
        <>
          <p className="mt-3 text-[9px] font-semibold tracking-[.08em] text-slate-400">{product.brand} • {categoryTitle}</p>
          <Link to={`/product/${product.slug}`} className="mt-1 block min-h-12 text-sm font-semibold leading-snug text-[#0B1526]">{product.name}</Link>
          <div className={`mt-3 flex ${product.price == null ? "items-start gap-2" : "items-center justify-between"}`}>
            <span className={`${product.price == null ? "min-w-0 flex-1 text-xs leading-tight" : "text-sm tabular-nums"} font-semibold text-[#0B1526]`}>{formatNaira(product.price)}</span>
            <button type="button" onClick={() => addItem(product)} aria-label={`Add ${product.name} to bag`} className="grid h-9 w-9 place-items-center rounded-full border border-slate-200 text-xl transition hover:border-[#2563EB] hover:text-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]">+</button>
          </div>
        </>
      )}
    </article>
  )
}

ProductCard.propTypes = { product: PropTypes.object.isRequired, variant: PropTypes.oneOf(["dark", "light"]) }
