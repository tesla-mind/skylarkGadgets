import { useEffect, useMemo, useState } from 'react'
import { FiArrowRight, FiMenu, FiShoppingBag, FiSearch, FiX } from 'react-icons/fi'
import { everydayProducts, categories, featuredProducts, footerColumns, navLinks } from './homeData.js'
import { CategoryIcon, ProductArtwork, SearchIcon, StorefrontArtwork, TrustIcon } from './HomeArtwork.jsx'

const formatMoney = (value) => `₦${value.toLocaleString('en-NG')}`

function IconButton({ label, onClick, children, className = '' }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className={`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 ${className}`}>
      {children}
    </button>
  )
}

export default function HomePage() {
  const [activeFilter, setActiveFilter] = useState('All')
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [bagOpen, setBagOpen] = useState(false)
  const [bag, setBag] = useState([])
  const [toast, setToast] = useState('')

  useEffect(() => {
    if (!toast) return undefined
    const timeout = window.setTimeout(() => setToast(''), 1800)
    return () => window.clearTimeout(timeout)
  }, [toast])

  const bagCount = bag.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = bag.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const filteredEveryday = useMemo(() => {
    const categoryMatches = activeFilter === 'All'
      ? everydayProducts
      : everydayProducts.filter((product) => product.category === activeFilter.toLowerCase())
    const query = searchQuery.trim().toLowerCase()
    return query
      ? categoryMatches.filter((product) => `${product.brand} ${product.name}`.toLowerCase().includes(query))
      : categoryMatches
  }, [activeFilter, searchQuery])

  const addToBag = (product) => {
    setBag((current) => {
      const existing = current.find((item) => item.id === product.id)
      return existing
        ? current.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
        : [...current, { ...product, quantity: 1 }]
    })
    setToast(`${product.name} added to bag`)
  }

  const setQuantity = (id, quantity) => {
    setBag((current) => quantity <= 0
      ? current.filter((item) => item.id !== id)
      : current.map((item) => item.id === id ? { ...item, quantity } : item))
  }

  return (
    <div className="min-h-screen bg-white text-[#0B1526] font-['Poppins',system-ui,-apple-system,'Segoe_UI',Roboto,sans-serif] antialiased">
      <div className="h-8 bg-[#060D17] text-white text-[11px]">
        <div className="mx-auto max-w-[1280px] h-full px-4 sm:px-6 lg:px-10 grid grid-cols-1 sm:grid-cols-3 items-center">
          <span className="hidden sm:block">Made for your next big leap</span>
          <span className="text-center">Free delivery on orders over ₦250,000</span>
          <a href="#shortlist" className="hidden sm:block justify-self-end text-sm font-medium hover:text-[#F5C518] transition">Explore the collection →</a>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-[1280px] h-[72px] px-4 sm:px-6 lg:px-10 flex items-center gap-4">
          <a href="#top" className="text-xl font-bold tracking-[-0.03em] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]">SkyLarksPlace.</a>
          <nav className="hidden md:flex items-center gap-7 mx-auto" aria-label="Primary navigation">
            {navLinks.map((link) => (
              <a key={link.label} href={link.href} className={`text-sm font-medium transition hover:text-[#2563EB] ${link.active ? 'text-[#2563EB]' : 'text-[#0B1526]'}`}>{link.label}</a>
            ))}
          </nav>
          <div className="ml-auto md:ml-0 flex items-center gap-2">
            <IconButton label={searchOpen ? 'Close search' : 'Open search'} onClick={() => setSearchOpen((open) => !open)} className="w-10 h-10 grid place-items-center rounded-full hover:bg-slate-100"><SearchIcon /></IconButton>
            <IconButton label="Open shopping bag" onClick={() => setBagOpen(true)} className="relative w-10 h-10 grid place-items-center rounded-full hover:bg-slate-100">
              <FiShoppingBag className="w-5 h-5" />
              <span className="absolute -right-0.5 -top-0.5 min-w-5 h-5 px-1 rounded-full bg-[#2563EB] text-white text-[10px] font-bold grid place-items-center">{bagCount}</span>
            </IconButton>
            <IconButton label="Toggle mobile menu" onClick={() => setMenuOpen((open) => !open)} className="md:hidden w-10 h-10 grid place-items-center rounded-full hover:bg-slate-100"><FiMenu className="w-5 h-5" /></IconButton>
          </div>
        </div>
        {searchOpen && (
          <div className="border-t border-slate-100 px-4 sm:px-6 lg:px-10 py-3 bg-white">
            <div className="mx-auto max-w-[1280px] relative">
              <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} autoFocus placeholder="Search the good stuff..." aria-label="Search products" className="w-full h-11 rounded-full border border-slate-200 pl-11 pr-11 text-sm outline-none focus:ring-2 focus:ring-[#2563EB]" />
              {searchQuery && <button type="button" aria-label="Clear search" onClick={() => setSearchQuery('')} className="absolute right-4 top-1/2 -translate-y-1/2"><FiX /></button>}
            </div>
          </div>
        )}
        {menuOpen && (
          <nav className="md:hidden border-t border-slate-100 bg-white px-4 py-3 grid gap-1" aria-label="Mobile navigation">
            {navLinks.map((link) => <a key={link.label} onClick={() => setMenuOpen(false)} href={link.href} className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-slate-50">{link.label}</a>)}
          </nav>
        )}
      </header>

      <main>
        <section id="top" className="relative min-h-[560px] overflow-hidden bg-gradient-to-b from-[#4A5A69] to-[#0B1526]">
          <div className="absolute bottom-0 left-0 right-0 h-[38%] [clip-path:polygon(17%_100%,83%_100%,100%_0,0_0)] bg-[#101D33]" />
          <div className="relative z-10 mx-auto max-w-[1280px] min-h-[560px] px-6 sm:px-10 lg:px-10 grid lg:grid-cols-[44%_56%] items-center">
            <div className="py-14 lg:py-0 text-white">
              <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F5C518]"><span className="w-2 h-2 rounded-full bg-[#F5C518]" />A DIFFERENT KIND OF TECH STORE</p>
              <h1 className="mt-5 text-[52px] sm:text-[68px] lg:text-[78px] leading-[1.08] font-semibold tracking-[-0.025em]">
                <span className="block">Come on in.</span>
                <span className="block">Your next</span>
                <span className="block text-[#F5C518]">favourite is</span>
                <span className="block text-[#F5C518]">inside.</span>
              </h1>
              <p className="mt-6 text-sm sm:text-base font-normal leading-relaxed text-slate-200">Thoughtful tech. Hands-on discovery.<br />The good stuff, all in one place.</p>
            </div>
            <div className="hidden lg:block h-[420px]"><StorefrontArtwork /></div>
          </div>
        </section>

        <section className="bg-[#0B1526] text-white">
          <div className="mx-auto max-w-[1280px] px-6 sm:px-10 lg:px-10 py-14 lg:py-16 grid lg:grid-cols-[38%_62%] gap-8 items-center">
            <div>
              <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F5C518]"><span className="w-2 h-2 rounded-full bg-[#2563EB]" />WELCOME TO SKYLARKSPLACE</p>
              <h2 className="mt-5 text-[44px] sm:text-[52px] leading-tight font-semibold tracking-[-0.02em]">You’re in.<br /><span className="text-[#F5C518]">Find a little wow.</span></h2>
              <p className="mt-5 text-sm font-normal leading-relaxed text-slate-300">Phones, games, cameras, and good ideas.<br />Take a look around.</p>
              <a href="#shortlist" className="mt-7 inline-flex h-11 items-center gap-2 rounded-lg bg-[#F5C518] px-5 text-sm font-medium text-[#0B1526] hover:bg-[#FFD83D] transition">Browse the good stuff <FiArrowRight /></a>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#101D33] p-5 sm:p-6 min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F5C518]">AN EVERYDAY EDIT</p>
              <div className="mt-2 flex items-center justify-between gap-3"><h3 className="text-xl sm:text-2xl font-semibold">Good things, daily.</h3><a href="#shortlist" className="shrink-0 text-sm font-medium text-[#F5C518]">Shop all finds →</a></div>
              <div className="mt-5 flex flex-wrap gap-2">
                {['All', 'Accessories', 'Audio', 'Wearables'].map((filter) => (
                  <button key={filter} type="button" onClick={() => setActiveFilter(filter)} className={`h-8 rounded-full px-4 text-sm font-medium border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${activeFilter === filter ? 'border-white bg-white text-[#0B1526]' : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/30'}`}>{filter}</button>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
                {filteredEveryday.map((product) => (
                  <article key={product.id} className="min-w-0 text-[#0B1526]">
                    <div className="aspect-[1.22] rounded-lg grid place-items-center overflow-hidden" style={{ backgroundColor: product.bg }}>
                      <ProductArtwork type={product.thumb} className="w-[82%] h-[82%]" />
                    </div>
                    <p className="mt-2 text-[8px] font-bold tracking-[.12em] text-slate-400">{product.brand}</p>
                    <h4 className="mt-0.5 min-h-8 text-[11px] sm:text-xs font-semibold leading-snug text-white truncate">{product.name}</h4>
                    <div className="mt-1 flex items-center justify-between text-white"><span className="text-[10px] sm:text-xs font-semibold tabular-nums whitespace-nowrap">{formatMoney(product.price)}</span><button type="button" aria-label={`Add ${product.name} to bag`} onClick={() => addToBag(product)} className="w-7 h-7 shrink-0 rounded-full bg-white text-[#0B1526] grid place-items-center text-lg leading-none hover:bg-[#F5C518] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]">+</button></div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[#EEF4FC]">
          <div className="mx-auto max-w-[1280px] h-12 px-4 flex items-center justify-center text-center text-[11px] sm:text-xs text-slate-600">
            <span className="mr-2 w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
            <span>Good things happen when you find the right tech. So we make finding it a little easier.</span>
            <a href="#shortlist" className="hidden sm:inline ml-2 text-sm font-medium text-[#2563EB]">• Meet your next favourite →</a>
          </div>
        </section>

        <section id="categories" className="bg-[#F8FAFC]">
          <div className="mx-auto max-w-[1280px] px-6 sm:px-10 lg:px-10 py-16">
            <div className="flex items-end justify-between gap-4"><div><p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2563EB]">YOUR WORLD, UPGRADED</p><h2 className="mt-2 text-[36px] sm:text-[42px] leading-tight font-semibold tracking-[-0.02em]">Inside the store. Start anywhere.</h2><p className="mt-2 text-sm font-normal leading-relaxed text-slate-500">Explore the things you use, play, and create.</p></div><a href="#shortlist" className="hidden sm:block shrink-0 text-sm font-medium text-[#2563EB]">See everything →</a></div>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {categories.map((category) => (
                <a key={category.title} href="#shortlist" className="relative min-h-[170px] rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-[#2563EB]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]">
                  <div className="w-12 h-12 rounded-xl bg-[#EEF4FC] text-[#2563EB] grid place-items-center"><CategoryIcon type={category.icon} /></div>
                  <span className="absolute right-6 top-5 text-[10px] text-slate-400">{category.index}</span>
                  <div className="mt-7"><h3 className="text-lg font-semibold leading-snug">{category.title}</h3><p className="mt-1 text-xs font-normal leading-relaxed text-slate-500">{category.subtitle}</p></div>
                  <span className="absolute right-6 bottom-6 text-xl text-slate-400" aria-hidden>↗</span>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section id="shortlist" className="bg-white">
          <div className="mx-auto max-w-[1280px] px-6 sm:px-10 lg:px-10 py-16">
            <div className="flex items-end justify-between gap-4"><div><p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2563EB]">THE SKYLARKSPLACE SHORTLIST</p><h2 className="mt-2 text-[36px] sm:text-[42px] leading-tight font-semibold tracking-[-0.02em]">Worth a closer look.</h2></div><a href="#top" className="hidden sm:block shrink-0 text-sm font-medium text-[#2563EB]">Shop all gadgets →</a></div>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <article key={product.id} className="rounded-2xl border border-slate-200 bg-white p-3 transition hover:-translate-y-1 hover:shadow-lg focus-within:ring-2 focus-within:ring-[#2563EB]">
                  <div className="relative h-[180px] rounded-xl overflow-hidden grid place-items-center" style={{ backgroundColor: product.bg }}>
                    <span className="absolute left-3 top-3 rounded-full bg-[#2563EB] px-2.5 py-1 text-[9px] font-semibold text-white">{product.badge}</span>
                    <ProductArtwork type={product.thumb} className="w-[84%] h-[84%]" />
                  </div>
                  <p className="mt-3 text-[9px] font-bold tracking-[.08em] text-slate-400">{product.meta}</p>
                  <h3 className="mt-1 min-h-12 text-sm font-semibold leading-snug">{product.name}</h3>
                  <div className="mt-3 flex items-center justify-between"><span className="text-sm font-semibold tabular-nums">{formatMoney(product.price)}</span><button type="button" aria-label={`Add ${product.name} to bag`} onClick={() => addToBag(product)} className="w-9 h-9 rounded-full border border-slate-200 grid place-items-center text-xl hover:border-[#2563EB] hover:text-[#2563EB] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]">+</button></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="relative overflow-hidden bg-[#0B1526] text-white">
          <div aria-hidden="true" className="absolute right-[8%] top-1/2 -translate-y-1/2 text-[390px] leading-none font-black text-[#1B2A42] opacity-70 select-none">N</div>
          <div className="relative z-10 mx-auto max-w-[1280px] px-6 sm:px-10 lg:px-10 py-16 min-h-[270px] flex items-center">
            <div className="max-w-[620px]"><p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F5C518]">A LITTLE LESS SCROLLING. A LOT MORE GOOD STUFF.</p><h2 className="mt-4 text-[44px] sm:text-[56px] leading-tight font-semibold tracking-[-0.02em]">Tech should feel<br />like <span className="text-[#F5C518]">your</span> kind of thing.</h2><p className="mt-5 max-w-[520px] text-sm font-normal leading-relaxed text-slate-300">We pick the pieces that make everyday life a bit brighter, a bit easier, and a lot more yours.</p><a href="#shortlist" className="mt-5 inline-flex text-sm font-medium text-[#F5C518]">Find your thing →</a></div>
          </div>
        </section>

        <section className="bg-white border-b border-slate-100">
          <div className="mx-auto max-w-[1280px] px-6 sm:px-10 lg:px-10 py-10 grid sm:grid-cols-3 gap-8 sm:gap-4">
            {[['shield', 'The real deal', 'Hand-picked tech.'], ['truck', 'On its way', 'Delivery across Nigeria.'], ['message', 'Here for you', 'Easy to reach when you need us.']].map(([icon, title, copy]) => (
              <div key={title} className="flex items-center sm:justify-center gap-4"><span className="w-11 h-11 shrink-0 rounded-full bg-[#EEF4FC] text-[#2563EB] grid place-items-center"><TrustIcon type={icon} /></span><div><h3 className="text-sm font-semibold">{title}</h3><p className="mt-1 text-xs font-normal leading-relaxed text-slate-500">{copy}</p></div></div>
            ))}
          </div>
        </section>
      </main>

      <footer id="footer" className="bg-[#0B1526] text-slate-300">
        <div className="mx-auto max-w-[1280px] px-6 sm:px-10 lg:px-10 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div><div className="text-xl font-bold tracking-[-0.03em] text-white">SkyLarksPlace.</div><p className="mt-3 text-sm font-normal leading-relaxed text-slate-400">Good tech. Good energy.</p><p className="mt-1 text-sm font-normal leading-relaxed text-slate-400">A better way to find your next favourite.</p></div>
          {footerColumns.map((column) => <div key={column.title}><h3 className="text-sm font-bold text-white">{column.title}</h3><ul className="mt-4 space-y-2">{column.links.map((link) => <li key={link}><a href={link === 'Shopping cart' ? '#top' : '#shortlist'} className="text-sm text-slate-400 hover:text-white transition">{link}</a></li>)}</ul></div>)}
        </div>
        <div className="mx-auto max-w-[1280px] px-6 sm:px-10 lg:px-10 h-16 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500"><span>© 2026 SkyLarksPlace. Made for the curious.</span><span>Lagos, Nigeria</span></div>
      </footer>

      {toast && <div role="status" className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#0B1526] px-5 py-3 text-xs font-semibold text-white shadow-xl">{toast}</div>}

      {bagOpen && (
        <div className="fixed inset-0 z-50">
          <button type="button" aria-label="Close shopping bag" onClick={() => setBagOpen(false)} className="absolute inset-0 bg-[#060D17]/50" />
          <aside className="absolute right-0 top-0 h-full w-full max-w-[400px] bg-white shadow-2xl p-6" aria-label="Shopping bag">
            <div className="flex items-center justify-between"><h2 className="text-xl font-semibold tracking-[-0.02em] leading-tight">Your bag</h2><IconButton label="Close shopping bag" onClick={() => setBagOpen(false)} className="w-10 h-10 grid place-items-center rounded-full hover:bg-slate-100"><FiX /></IconButton></div>
            {bag.length === 0 ? (
              <div className="h-[70%] grid place-items-center text-center"><div><FiShoppingBag className="mx-auto w-8 h-8 text-slate-300" /><p className="mt-3 text-sm text-slate-500">Your bag is ready for something good.</p></div></div>
            ) : (
              <>
                <div className="mt-6 space-y-4 max-h-[70vh] overflow-auto">
                  {bag.map((item) => (
                    <div key={item.id} className="flex gap-3 border-b border-slate-100 pb-4">
                      <div className="w-16 h-16 shrink-0 rounded-lg grid place-items-center" style={{ backgroundColor: item.bg || '#EEF4FC' }}><ProductArtwork type={item.thumb} className="w-[84%] h-[84%]" /></div>
                      <div className="min-w-0 flex-1"><h3 className="text-xs font-semibold leading-snug truncate">{item.name}</h3><p className="mt-1 text-xs font-semibold tabular-nums">{formatMoney(item.price)}</p><div className="mt-2 flex items-center gap-2"><button type="button" aria-label={`Decrease ${item.name} quantity`} onClick={() => setQuantity(item.id, item.quantity - 1)} className="w-7 h-7 rounded border border-slate-200">−</button><span className="text-xs">{item.quantity}</span><button type="button" aria-label={`Increase ${item.name} quantity`} onClick={() => setQuantity(item.id, item.quantity + 1)} className="w-7 h-7 rounded border border-slate-200">+</button></div></div>
                    </div>
                  ))}
                </div>
                <div className="absolute bottom-0 left-0 right-0 border-t border-slate-200 bg-white p-6"><div className="flex justify-between text-sm font-semibold"><span>Subtotal</span><span className="tabular-nums">{formatMoney(subtotal)}</span></div><button type="button" className="mt-4 h-12 w-full rounded-lg bg-[#2563EB] text-sm font-medium text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2">Checkout</button></div>
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  )
}
