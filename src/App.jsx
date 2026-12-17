import { useEffect, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { AnnouncementBar } from './components/AnnouncementBar.jsx'
import { SplashCurtain } from './components/SplashCurtain.jsx'
import { Header } from './components/Header.jsx'
import { Hero } from './components/Hero.jsx'
import { ProductGrid } from './components/ProductGrid.jsx'
import { InspectModal } from './components/InspectModal.jsx'
import { CartDrawer } from './components/CartDrawer.jsx'
import { Footer } from './components/Footer.jsx'
import { SearchPage } from './components/SearchPage.jsx'
import { selectFilteredProducts, useCatalogStore } from './store/useCatalogStore.js'
import { useCartStore } from './store/useCartStore.js'
import { useInspectStore } from './store/useInspectStore.js'
import { siteService } from './services/siteService.js'
import { SEARCH_MODE } from './config/env.js'
import { useDebouncedValue } from './hooks/useDebouncedValue.js'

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
  const [isSearchPage, setIsSearchPage] = useState(false)
  const [initialSearchQuery, setInitialSearchQuery] = useState('')
  const filtered = useCatalogStore(useShallow(selectFilteredProducts))
  const debouncedQuery = useDebouncedValue(catalog.searchQuery, SEARCH_MODE === 'server' ? 300 : 0)

  useEffect(() => {
    if (window.location.hash === '#search') {
      window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}`)
    }

    const syncSearchPage = () => setIsSearchPage(window.location.hash === '#search')
    window.addEventListener('hashchange', syncSearchPage)
    return () => window.removeEventListener('hashchange', syncSearchPage)
  }, [])

  useEffect(() => {
    useCatalogStore.getState().loadProducts()
    siteService.getSiteContent().then(setSiteContent).catch(() => {})
  }, [])

  useEffect(() => {
    if (SEARCH_MODE === 'server' && catalog.categories.length > 0) {
      useCatalogStore.getState().runServerSearch({
        query: debouncedQuery,
        categoryId: catalog.activeCategory,
      })
    }
  }, [debouncedQuery, catalog.activeCategory, catalog.categories.length])

  const featured = catalog.products.find((product) => product.id === siteContent.featuredProductId)
  const shelfProducts = siteContent.shelfProductIds.map((id) => catalog.products.find((product) => product.id === id)).filter(Boolean)
  const openSearchPage = (query = '') => {
    setInitialSearchQuery(query)
    window.location.hash = 'search'
  }

  return (
    <>
      <SplashCurtain />
      {isSearchPage ? (
        <SearchPage
          initialQuery={initialSearchQuery}
          onBack={() => { window.location.hash = 'top' }}
          cardColors={catalog.cardColors}
          onSelectColor={catalog.setCardColor}
          onInspect={(productId, colorId) => openInspect(productId, colorId)}
          onAdd={addItem}
        />
      ) : (
        <>
          <AnnouncementBar text={siteContent.announcementText} />
          <Header searchQuery={catalog.searchQuery} setSearchQuery={catalog.setSearchQuery} onOpenSearch={openSearchPage} />
          <Hero featured={featured} shelfProducts={shelfProducts} dispatchText={siteContent.dispatchTimerText} whatsappNumber={siteContent.whatsappNumber} />
          {catalog.loading ? (
            <main id="products" className="max-w-6xl mx-auto px-4 py-10 sm:py-14">
              <div className="h-10 w-48 rounded-lg animate-pulse bg-skylark-blue/20 mb-6" />
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-5">{Array.from({ length: 8 }, (_, index) => <div key={index} className="h-64 sm:h-72 rounded-3xl animate-pulse" style={{ backgroundColor: 'var(--surface-2)' }} />)}</div>
            </main>
          ) : catalog.error ? (
            <main className="max-w-6xl mx-auto px-4 py-16 text-center"><p className="font-extrabold mb-4">{catalog.error}</p><button type="button" onClick={SEARCH_MODE === 'server' ? catalog.runServerSearch : catalog.loadProducts} className="px-5 py-2 rounded-full text-xs font-extrabold bg-skylark-blue text-white">Retry</button></main>
          ) : (
            <ProductGrid products={filtered} categories={catalog.categories} swatches={catalog.swatches} cardColors={catalog.cardColors} searchQuery={catalog.searchQuery} activeCategory={catalog.activeCategory} onCategoryChange={catalog.setActiveCategory} onSelectColor={catalog.setCardColor} onInspect={(productId) => openInspect(productId, catalog.cardColors[productId] || catalog.swatches[0]?.id)} onAdd={addItem} onReset={catalog.resetFilters} />
          )}
          <Footer content={siteContent} />
        </>
      )}
      <InspectModal />
      <CartDrawer />
    </>
  )
}
