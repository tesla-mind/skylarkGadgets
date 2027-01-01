import PropTypes from "prop-types"
import { Link } from "../common/StorefrontLink.jsx"
import { useCart } from "../../hooks/useCart.js"
import { formatNaira, getCategory } from "../../data/catalog.js"
import { ProductArtwork } from "./ProductArtwork.jsx"
import AddToBagButton from "./AddToBagButton.jsx"

export default function ProductCard({ product, variant = "light" }) {
  console.log("[ProductCard]", product)
  const { addItem } = useCart()
  const dark = variant === "dark"
  const categoryTitle = product.categoryTitle || getCategory(product.category)?.title || "Category pending"
  const productName = product.name || "Product name unavailable"
  const brandName = typeof product.brand === "object"
    ? product.brand?.name || product.brand?.title || ""
    : product.brand || ""
  const metadata = [brandName, categoryTitle].filter(Boolean).join(" · ")
  const price = product.price ?? product.variants?.[0]?.price
  const productId = product.productId ?? product.id ?? product._id
  const productUrl = productId == null || String(productId).trim() === ""
    ? null
    : `/product/${encodeURIComponent(productId)}`
  return (
    <article
      data-testid="product-card"
      className={`group flex h-[330px] w-full min-w-0 flex-col overflow-hidden rounded-none border shadow-none transition-colors sm:h-[390px] lg:h-[430px] ${dark ? "border-white/10 bg-[var(--brand-bg)] text-[var(--brand-text)] hover:border-white/30" : "border-[var(--line)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--focus)]"}`}
    >
      {productUrl ? (
        <Link to={productUrl} className="relative block h-[70%] w-full shrink-0 overflow-hidden rounded-none p-0">
          {!dark && product.badge && <span className="absolute left-2 top-2 rounded-none bg-[#2563EB] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">{product.badge}</span>}
          <ProductArtwork
            product={product}
            imageClassName="block h-full w-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
        </Link>
      ) : (
        <div className="relative block h-[70%] w-full shrink-0 overflow-hidden rounded-none p-0">
          <ProductArtwork product={product} imageClassName="block h-full w-full object-cover object-center" />
        </div>
      )}
      <div className="flex min-h-0 flex-1 flex-col justify-between p-2.5 sm:p-3.5 lg:p-4">
        <div className="min-w-0">
          <p className={`truncate text-[10px] uppercase tracking-wide ${dark ? "text-slate-400" : "text-slate-500"}`}>{metadata}</p>
          {productUrl
            ? <Link to={productUrl} className={`mt-1 line-clamp-2 text-xs font-semibold leading-snug sm:text-sm ${dark ? "text-white" : "text-[#0B1526]"}`}>{productName}</Link>
            : <span className={`mt-1 line-clamp-2 text-xs font-semibold leading-snug sm:text-sm ${dark ? "text-white" : "text-[#0B1526]"}`}>{productName}</span>}
        </div>
        <div className="flex min-w-0 items-center justify-between gap-1">
          <span className={`min-w-0 font-semibold ${price == null ? "flex-1 text-[10px] leading-tight sm:text-xs" : "whitespace-nowrap text-xs tabular-nums sm:text-sm"} ${dark ? "text-white" : "text-[#0B1526]"}`}>{formatNaira(price)}</span>
          <button type="button" onClick={() => addItem(product)} aria-label={`Add ${productName} to bag`} className={`grid h-7 w-7 shrink-0 place-items-center rounded-none border text-lg leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] sm:h-8 sm:w-8 ${dark ? "border-white/20 text-white hover:border-white/50 hover:bg-white hover:text-[#0B1526]" : "border-slate-200 text-[#0B1526] hover:border-slate-400 hover:bg-slate-50"}`}>+</button>
        </div>
      </div>
    </article>
  )
}

ProductCard.propTypes = { product: PropTypes.object.isRequired, variant: PropTypes.oneOf(["dark", "light"]) }
