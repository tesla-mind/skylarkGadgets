import { useEffect, useState } from 'react'
import { AnnouncementBar } from './components/AnnouncementBar.jsx'
import { SplashCurtain } from './components/SplashCurtain.jsx'
import { Header } from './components/Header.jsx'
import { Hero } from './components/Hero.jsx'
import { ProductGrid } from './components/ProductGrid.jsx'
import { InspectModal } from './components/InspectModal.jsx'
import { CartDrawer } from './components/CartDrawer.jsx'
import { Footer } from './components/Footer.jsx'
import { useCatalogStore } from './store/useCatalogStore.js'
import { useCartStore } from './store/useCartStore.js'
import { useInspectStore } from './store/useInspectStore.js'
import { siteService } from './services/siteService.js'

const fallbackContent = {
  announcementText: 'NATIONWIDE EXPRESS: 3 to 5 working days',
  dispatchTimerText: 'Dispatch: 02h 14m',
  whatsappNumber: '2349030084125',
  featuredProductId: 'samsung-s26-ultra-256',
  shelfProductIds: ['iphone-14-pro-128', 'macbook-air-m2-13'],
  phones: ['0903 008 4125', '0901 374 7768'],
  socialLinks: { instagram: 'https://instagram.com/skylarksplace', x: 'https://x.com/SkylarksPlace', tiktok: 'https://www.tiktok.com/@skylarksplace' },
}

export default function App() {
  const catalog = useCatalogStore()
  const addItem = useCartStore((state) => state.addItem)
  const openInspect = useInspectStore((state) => state.openInspect)
  const [siteContent, setSiteContent] = useState(fallbackContent)

  useEffect(() => {
    useCatalogStore.getState().loadCatalog()
    siteService.getSiteContent().then(setSiteContent).catch(() => {})
  }, [])

  const filtered = catalog.filteredProducts()
  const featured = catalog.products.find((product) => product.id === siteContent.featuredProductId)
  const shelfProducts = siteContent.shelfProductIds.map((id) => catalog.products.find((product) => product.id === id)).filter(Boolean)

  return (
    <>
      <SplashCurtain />
      <AnnouncementBar text={siteContent.announcementText} />
      <Header searchQuery={catalog.searchQuery} onSearch={catalog.setSearchQuery} />
      <Hero featured={featured} shelfProducts={shelfProducts} dispatchText={siteContent.dispatchTimerText} whatsappNumber={siteContent.whatsappNumber} />
      {catalog.loading ? (
        <main id="products" className="max-w-6xl mx-auto px-4 py-10 sm:py-14">
          <div className="h-10 w-48 rounded-lg animate-pulse bg-skylark-blue/20 mb-6" />
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">{Array.from({ length: 8 }, (_, index) => <div key={index} className="h-72 rounded-3xl animate-pulse" style={{ backgroundColor: 'var(--surface-2)' }} />)}</div>
        </main>
      ) : catalog.error ? (
        <main className="max-w-6xl mx-auto px-4 py-16 text-center"><p className="font-extrabold mb-4">{catalog.error}</p><button type="button" onClick={catalog.loadCatalog} className="px-5 py-2 rounded-full text-xs font-extrabold bg-skylark-blue text-white">Retry</button></main>
      ) : (
        <ProductGrid products={filtered} categories={catalog.categories} swatches={catalog.swatches} cardColors={catalog.cardColors} searchQuery={catalog.searchQuery} activeCategory={catalog.activeCategory} onCategoryChange={catalog.setCategory} onSelectColor={catalog.setCardColor} onInspect={(productId) => openInspect(productId, catalog.cardColors[productId] || catalog.swatches[0]?.id)} onAdd={addItem} onReset={catalog.resetFilters} />
      )}
      <InspectModal />
      <CartDrawer />
      <Footer content={siteContent} />
    </>
  )
}
