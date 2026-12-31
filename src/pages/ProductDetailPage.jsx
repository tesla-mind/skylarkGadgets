import { useState } from "react"
import { useParams } from "react-router-dom"
import { FiCheck, FiChevronRight } from "react-icons/fi"
import { FaWhatsapp } from "react-icons/fa"
import { formatNaira, getCategory, getProduct, hasProductPrice, products } from "../data/catalog.js"
import { useCart } from "../hooks/useCart.js"
import { ProductArtwork } from "../components/products/ProductArtwork.jsx"
import ProductCard from "../components/products/ProductCard.jsx"
import { Link } from "../components/common/StorefrontLink.jsx"
import { buildSingleProductOrderUrl } from "../utils/storefront/whatsapp.js"
import PriceInquiryLink from "../components/products/PriceInquiryLink.jsx"

export default function ProductDetailPage() {
  const { slug } = useParams()
  const product = getProduct(slug)
  const [quantity, setQuantity] = useState(1)
  const [selectedGallery, setSelectedGallery] = useState(null)
  const { addItem } = useCart()
  if (!product) return <main className="mx-auto max-w-3xl px-6 py-24 text-center"><h1 className="text-3xl font-semibold tracking-[-0.02em]">We couldn’t find that product.</h1><p className="mt-3 text-sm text-[var(--muted)]">It may have moved or sold out.</p><Link to="/shop" className="mt-6 inline-flex rounded-lg bg-[var(--blue)] px-5 py-3 text-sm font-medium text-white">Browse the collection</Link></main>

  const category = getCategory(product.category)
  const hasPrice = hasProductPrice(product)
  const related = products.filter((entry) => entry.slug !== product.slug).slice(0, 4)
  const productImages = product.imageGallery || []
  const selectedFile = selectedGallery?.slug === product.slug ? selectedGallery.imageFile : null
  const selectedImage = productImages.find((image) => image.imageFile === selectedFile) || productImages[0]
  const displayedProduct = selectedImage
    ? { ...product, imageFile: selectedImage.imageFile, imageUrl: selectedImage.imageUrl }
    : product
  const addProduct = () => addItem(product, quantity)

  return <main className="bg-[var(--surface)]">
    <div className="mx-auto max-w-[1280px] px-6 pt-7 sm:px-10 lg:px-10"><nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]"><Link to="/" className="hover:text-[var(--blue)]">Home</Link><FiChevronRight aria-hidden />{category ? <Link to={`/shop/${product.category}`} className="hover:text-[var(--blue)]">{category.title}</Link> : <span>Category pending</span>}<FiChevronRight aria-hidden /><span aria-current="page" className="text-[var(--text)]">{product.name}</span></nav></div>
    <section className="mx-auto grid max-w-[1280px] gap-10 px-6 py-10 sm:px-10 lg:grid-cols-2 lg:gap-16 lg:px-10">
      <div>
        <div className="relative grid min-h-[320px] place-items-center rounded-2xl p-8 sm:min-h-[480px]">{product.badge && <span className="absolute left-5 top-5 z-10 rounded-full bg-[var(--blue)] px-3 py-1.5 text-[10px] font-semibold text-white">{product.badge}</span>}<ProductArtwork product={displayedProduct} imageClassName="h-[80%] w-[80%] object-contain" /></div>
        {productImages.length > 1 && <div aria-label={`${product.name} photos`} className="mt-3 flex flex-wrap gap-2">{productImages.map((image, index) => <button key={image.imageFile} type="button" aria-label={`Show ${product.name} photo ${index + 1}`} aria-pressed={selectedImage?.imageFile === image.imageFile} onClick={() => setSelectedGallery({ slug: product.slug, imageFile: image.imageFile })} className={`h-16 w-16 overflow-hidden rounded-lg border p-1 ${selectedImage?.imageFile === image.imageFile ? "border-[var(--blue)] ring-2 ring-[var(--focus)]" : "border-[var(--line)]"}`}><ProductArtwork product={{ ...product, imageFile: image.imageFile, imageUrl: image.imageUrl }} imageClassName="h-full w-full object-contain" /></button>)}</div>}
      </div>
      <div className="flex flex-col justify-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--blue)]">{product.brand} • {category?.title || "Category pending"}</p>
        <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.025em] sm:text-4xl">{product.name}</h1>
        {hasPrice && <p className="mt-4 text-2xl font-semibold tabular-nums">{formatNaira(product.price)}</p>}
        <p className="mt-4 flex items-center gap-2 text-sm font-normal leading-relaxed text-[var(--success-text)]"><FiCheck aria-hidden />Genuine product, carefully selected.</p>
        {product.specs?.length > 0 && <><h2 className="mt-8 text-sm font-semibold">Good to know</h2><ul className="mt-3 space-y-2">{product.specs.map((spec) => <li key={spec} className="flex items-center gap-2 text-sm leading-relaxed text-[var(--muted)]"><FiCheck aria-hidden className="text-[var(--blue)]" />{spec}</li>)}</ul></>}
        {hasPrice ? (
          <>
            <div className="mt-7 flex flex-wrap items-center gap-3"><div className="flex h-12 items-center rounded-lg border border-[var(--line)]"><button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((value) => Math.max(1, value - 1))} className="h-full w-11 text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]">−</button><span className="w-8 text-center text-sm tabular-nums">{quantity}</span><button type="button" aria-label="Increase quantity" onClick={() => setQuantity((value) => value + 1)} className="h-full w-11 text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]">+</button></div><button type="button" onClick={addProduct} className="h-12 flex-1 rounded-lg bg-[var(--blue)] px-5 text-sm font-medium text-white hover:bg-[var(--blue)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] focus-visible:ring-offset-2">Add to bag</button></div>
            <a href={buildSingleProductOrderUrl({ ...product, categoryTitle: category?.title }, quantity)} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#25D366] px-5 text-sm font-medium text-[#062913] hover:bg-[#20c35e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2"><FaWhatsapp aria-hidden />Order via WhatsApp</a>
          </>
        ) : (
          <PriceInquiryLink product={product} className="mt-7 min-h-12 w-full text-sm" />
        )}
        <div className="mt-7 grid grid-cols-3 gap-3 border-t border-[var(--line)] pt-5 text-center text-[11px] text-[var(--muted)]"><span>Genuine products</span><span>Delivery nationwide</span><span>Here when you need us</span></div>
      </div>
    </section>
    <section className="bg-[var(--bg)]"><div className="mx-auto max-w-[1280px] px-3 py-12 sm:px-6 lg:px-8"><h2 className="text-2xl font-semibold leading-tight tracking-[-0.02em]">Worth a closer look.</h2><div className="mt-6 grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4 lg:gap-5">{related.map((entry) => <ProductCard key={entry.slug} product={{ ...entry, categoryTitle: getCategory(entry.category)?.title }} />)}</div></div></section>
  </main>
}
