import PropTypes from "prop-types"
import { Link } from "../common/StorefrontLink.jsx"
import { useCart } from "../../hooks/useCart.js"
import { formatNaira, getCategory, hasProductPrice } from "../../data/catalog.js"
import { ProductArtwork } from "./ProductArtwork.jsx"
import AddToBagButton from "./AddToBagButton.jsx"
import PriceInquiryLink from "./PriceInquiryLink.jsx"

export default function ProductCard({ product, variant = "light" }) {
  const { addItem } = useCart()
  const dark = variant === "dark"
  const hasPrice = hasProductPrice(product)
  const categoryTitle = product.categoryTitle || getCategory(product.category)?.title || "Category pending"
  return (
    <article
      data-testid="product-card"
      className={`group flex h-[330px] w-full min-w-0 flex-col overflow-hidden rounded-none border shadow-none transition-colors sm:h-[390px] lg:h-[430px] ${dark ? "border-white/10 bg-[var(--brand-bg)] text-[var(--brand-text)] hover:border-white/30" : "border-[var(--line)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--focus)]"}`}
    >
      <Link
        to={`/product/${product.slug}`}
        className="relative block h-[70%] w-full shrink-0 overflow-hidden rounded-none p-0"
      >
        {!dark && product.badge && <span className="absolute left-2 top-2 rounded-none bg-[var(--blue)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">{product.badge}</span>}
        <ProductArtwork
          product={product}
          imageClassName="block h-full w-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </Link>
      <div className="flex min-h-0 flex-1 flex-col justify-between p-2.5 sm:p-3.5 lg:p-4">
        <div className="min-w-0">
          <p className={`truncate text-[10px] uppercase tracking-wide ${dark ? "text-[var(--muted)]" : "text-[var(--muted)]"}`}>{product.brand} · {categoryTitle}</p>
          <Link to={`/product/${product.slug}`} className={`mt-1 line-clamp-2 text-xs font-semibold leading-snug sm:text-sm ${dark ? "text-[var(--brand-text)]" : "text-[var(--text)]"}`}>{product.name}</Link>
        </div>
        {hasPrice ? (
          <div className="flex min-w-0 items-center justify-between gap-1">
            <span className={`min-w-0 whitespace-nowrap text-xs font-semibold tabular-nums sm:text-sm ${dark ? "text-[var(--brand-text)]" : "text-[var(--text)]"}`}>{formatNaira(product.price)}</span>
            <AddToBagButton
              product={product}
              addItem={addItem}
              className={`grid h-7 w-7 shrink-0 place-items-center rounded-none border text-lg leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] sm:h-8 sm:w-8 ${dark ? "border-white/20 text-white hover:border-white/50 hover:bg-[var(--surface)] hover:text-[var(--text)]" : "border-[var(--line)] text-[var(--text)] hover:border-[var(--focus)] hover:bg-[var(--surface-2)]"}`}
              addedClassName="border-[#F5C518] bg-[#F5C518] text-[#0B1526]"
            />
          </div>
        ) : (
          <PriceInquiryLink
            product={product}
            className="w-full text-[10px] leading-tight sm:text-xs"
          />
        )}
      </div>
    </article>
  )
}

ProductCard.propTypes = { product: PropTypes.object.isRequired, variant: PropTypes.oneOf(["dark", "light"]) }
