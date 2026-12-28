import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import { FiCheck, FiChevronRight, FiTruck } from "react-icons/fi"
import { FaWhatsapp } from "react-icons/fa"
import { FREE_DELIVERY_THRESHOLD, formatNaira } from "../data/catalog.js"
import { useCart } from "../hooks/useCart.js"
import { ProductArtwork } from "../components/products/ProductArtwork.jsx"
import ProductCard from "../components/products/ProductCard.jsx"
import { Link } from "../components/common/StorefrontLink.jsx"
import { buildSingleProductOrderUrl } from "../utils/storefront/whatsapp.js"
import { productService } from "../services/productService.js"
import { useCatalogStore } from "../store/useCatalogStore.js"

export default function ProductDetailPage() {
  const { productId } = useParams()
  const { products, categories, loadProducts } = useCatalogStore()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [selectedGallery, setSelectedGallery] = useState(null)
  const { addItem } = useCart()
  useEffect(() => {
    let active = true
    loadProducts()
    productService.getProductById(productId)
      .then((result) => { if (active) setProduct(result) })
      .catch(() => { if (active) setProduct(null) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [loadProducts, productId])
  if (loading) return <main className="mx-auto max-w-3xl px-6 py-24 text-center"><p className="text-sm text-slate-500">Loading product…</p></main>
  if (!product) return <main className="mx-auto max-w-3xl px-6 py-24 text-center"><h1 className="text-3xl font-semibold tracking-[-0.02em]">Data not available yet.</h1><p className="mt-3 text-sm text-slate-500">Product details will appear when catalog data is connected.</p><Link to="/shop" className="mt-6 inline-flex rounded-lg bg-[#2563EB] px-5 py-3 text-sm font-medium text-white">Browse products</Link></main>

  const categoryValue = typeof product.category === "object" ? product.category?.slug : product.category
  const category = categories.find((entry) => entry.slug === categoryValue)
  const related = products.filter((entry) => entry.slug !== product.slug).slice(0, 4)
  const productImages = product.imageGallery?.length
    ? product.imageGallery
    : product.imageUrl ? [{ imageFile: product.imageUrl, imageUrl: product.imageUrl }] : []
  const selectedFile = selectedGallery?.slug === product.slug ? selectedGallery.imageFile : null
  const selectedImage = productImages.find((image) => image.imageFile === selectedFile) || productImages[0]
  const displayedProduct = selectedImage
    ? { ...product, imageFile: selectedImage.imageFile, imageUrl: selectedImage.imageUrl }
    : product
  const addProduct = () => addItem(product, quantity)

  return <main className="bg-white">
    <div className="mx-auto max-w-[1280px] px-6 pt-7 sm:px-10 lg:px-10"><nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-slate-500"><Link to="/" className="hover:text-[#2563EB]">Home</Link><FiChevronRight aria-hidden />{category ? <Link to={`/shop/${product.category}`} className="hover:text-[#2563EB]">{category.title}</Link> : <span>Category pending</span>}<FiChevronRight aria-hidden /><span aria-current="page" className="text-[#0B1526]">{product.name}</span></nav></div>
    <section className="mx-auto grid max-w-[1280px] gap-10 px-6 py-10 sm:px-10 lg:grid-cols-2 lg:gap-16 lg:px-10">
      <div>
        <div className="relative grid min-h-[320px] place-items-center rounded-2xl p-8 sm:min-h-[480px]">{product.badge && <span className="absolute left-5 top-5 z-10 rounded-full bg-[#2563EB] px-3 py-1.5 text-[10px] font-semibold text-white">{product.badge}</span>}<ProductArtwork product={displayedProduct} imageClassName="h-[80%] w-[80%] object-contain" /></div>
        {productImages.length > 1 && <div aria-label={`${product.name} photos`} className="mt-3 flex flex-wrap gap-2">{productImages.map((image, index) => <button key={image.imageFile} type="button" aria-label={`Show ${product.name} photo ${index + 1}`} aria-pressed={selectedImage?.imageFile === image.imageFile} onClick={() => setSelectedGallery({ slug: product.slug, imageFile: image.imageFile })} className={`h-16 w-16 overflow-hidden rounded-lg border p-1 ${selectedImage?.imageFile === image.imageFile ? "border-[#2563EB] ring-2 ring-[#2563EB]/20" : "border-slate-200"}`}><ProductArtwork product={{ ...product, imageFile: image.imageFile, imageUrl: image.imageUrl }} imageClassName="h-full w-full object-contain" /></button>)}</div>}
      </div>
      <div className="flex flex-col justify-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2563EB]">{product.brand?.name || product.brand || ""} • {category?.title || product.categoryTitle || "Category pending"}</p>
        <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.025em] sm:text-4xl">{product.name}</h1>
        <p className={`mt-4 font-semibold ${product.price == null ? "text-sm" : "text-2xl tabular-nums"}`}>{formatNaira(product.price)}</p>
        <p className="mt-4 flex items-center gap-2 text-sm font-normal leading-relaxed text-emerald-700"><FiCheck aria-hidden />Genuine product, carefully selected.</p>
        {product.specs?.length > 0 && <><h2 className="mt-8 text-sm font-semibold">Good to know</h2><ul className="mt-3 space-y-2">{product.specs.map((spec, index) => { const label = typeof spec === "string" ? spec : [spec.label || spec.key, spec.value || spec.text].filter(Boolean).join(": "); return <li key={`${label}-${index}`} className="flex items-center gap-2 text-sm leading-relaxed text-slate-600"><FiCheck aria-hidden className="text-[#2563EB]" />{label}</li> })}</ul></>}
        <p className="mt-5 flex items-center gap-2 text-xs text-slate-500"><FiTruck aria-hidden />Free delivery on orders over {formatNaira(FREE_DELIVERY_THRESHOLD)}</p>
        <div className="mt-7 flex flex-wrap items-center gap-3"><div className="flex h-12 items-center rounded-lg border border-slate-200"><button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((value) => Math.max(1, value - 1))} className="h-full w-11 text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]">−</button><span className="w-8 text-center text-sm tabular-nums">{quantity}</span><button type="button" aria-label="Increase quantity" onClick={() => setQuantity((value) => value + 1)} className="h-full w-11 text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]">+</button></div><button type="button" onClick={addProduct} className="h-12 flex-1 rounded-lg bg-[#2563EB] px-5 text-sm font-medium text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2">Add to bag</button></div>
        <a href={buildSingleProductOrderUrl({ ...product, categoryTitle: category?.title }, quantity)} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#25D366] px-5 text-sm font-medium text-[#062913] hover:bg-[#20c35e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2"><FaWhatsapp aria-hidden />Order via WhatsApp</a>
        <div className="mt-7 grid grid-cols-3 gap-3 border-t border-slate-100 pt-5 text-center text-[11px] text-slate-500"><span>Genuine products</span><span>Delivery nationwide</span><span>Here when you need us</span></div>
      </div>
    </section>
    <section className="bg-[#F8FAFC]"><div className="mx-auto max-w-[1280px] px-3 py-12 sm:px-6 lg:px-8"><h2 className="text-2xl font-semibold leading-tight tracking-[-0.02em]">Worth a closer look.</h2>{related.length ? <div className="mt-6 grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4 lg:gap-5">{related.map((entry) => <ProductCard key={entry.slug || entry.id} product={{ ...entry, categoryTitle: entry.categoryTitle || categories.find((item) => item.slug === (typeof entry.category === "object" ? entry.category?.slug : entry.category))?.title }} />)}</div> : <p className="mt-6 text-sm text-slate-500">No related products available yet.</p>}</div></section>
  </main>
}
