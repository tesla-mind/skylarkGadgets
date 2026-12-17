import PropTypes from 'prop-types'
import { FiSearch, FiShoppingBag, FiMoon, FiSun } from 'react-icons/fi'
import { useUiStore } from '../store/useUiStore.js'
import { useCartStore } from '../store/useCartStore.js'
import { useTheme } from '../hooks/useTheme.js'

export function Header({ searchQuery, setSearchQuery, onOpenSearch }) {
  const theme = useTheme()
  const setTheme = useUiStore((state) => state.setTheme)
  const openDrawer = useCartStore((state) => state.openDrawer)
  const count = useCartStore((state) => state.getItemCount())
  const handleSearchSubmit = (event) => {
    event.preventDefault()
    const normalizedQuery = searchQuery.trim()
    if (!normalizedQuery) return

    const stored = localStorage.getItem('search_histories')
    let histories
    try {
      histories = stored ? JSON.parse(stored) : []
    } catch {
      histories = []
    }

    const encodedQuery = encodeURIComponent(normalizedQuery)
    histories = histories.filter((history) => history !== encodedQuery)
    histories.unshift(encodedQuery)
    localStorage.setItem('search_histories', JSON.stringify(histories.slice(0, 20)))
  }

  return (
    <header className="sticky top-0 z-30 backdrop-blur-xl border-b  transition-colors" style={{  borderColor: 'var(--line)' }}>
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
        <a href="#top" className="flex items-center gap-2.5 shrink-0 group">
          <div className="w-10 h-10 rounded-xl bg-skylark-navy flex items-center justify-center border border-skylark-blue/40 shadow-md group-hover:scale-105 transition-transform">
            <svg className="w-6 h-6" viewBox="0 0 32 32" fill="none"><path d="M18 4L8 18H16L14 28L24 14H16L18 4Z" fill="#f5a01a"/><circle cx="24" cy="7" r="2.5" fill="#3b76ff"/></svg>
          </div>
          <div className="leading-none"><span className="font-display text-xl tracking-wide block" style={{ color: 'var(--text)' }}>SKYLARK’S<span className="text-skylark-blue">.</span></span><span className="text-[10px] font-extrabold uppercase tracking-widest text-skylark-amber">Place Gadgets</span></div>
        </a>
        <form className="hidden sm:block relative flex-1 max-w-md mx-auto" onSubmit={handleSearchSubmit}>
          <FiSearch className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--muted)' }} />
          <input type="search" value={searchQuery} onFocus={() => onOpenSearch(searchQuery)} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search iPhone, MacBook, AirPods, Mi-Fi..." aria-label="Search gadgets"
            className="w-full pl-10 pr-4 py-2 text-sm rounded-full border outline-none transition focus:ring-2 focus:ring-skylark-blue"
            style={{ backgroundColor: 'var(--bg)', color: 'var(--text)', borderColor: 'var(--line)' }} />
        </form>
        <div className="flex items-center gap-2 shrink-0">
          <button type="button" onClick={() => onOpenSearch()} aria-label="Search gadgets" className="sm:hidden w-10 h-10 rounded-full border flex items-center justify-center transition hover:border-skylark-blue" style={{ backgroundColor: 'var(--surface-2)', color: 'var(--text)', borderColor: 'var(--line)' }}><FiSearch /></button>
          <button type="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="Toggle Light/Dark Theme" className="w-10 h-10 rounded-full border flex items-center justify-center transition hover:border-skylark-blue" style={{ backgroundColor: 'var(--surface-2)', color: 'var(--text)', borderColor: 'var(--line)' }}>{theme === 'dark' ? <FiSun /> : <FiMoon />}</button>
          <button type="button" onClick={openDrawer} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-extrabold shadow-lg shadow-skylark-blue/25 transition active:scale-95" style={{ backgroundColor: 'var(--blue)', color: '#fff' }}><FiShoppingBag className="w-4 h-4" /><span className="hidden sm:inline">Bag</span><span data-testid="cart-count" className="px-2 py-0.5 text-xs rounded-full bg-skylark-amber text-skylark-navy font-extrabold">{count}</span></button>
        </div>
      </div>
    </header>
  )
}
Header.propTypes = { searchQuery: PropTypes.string.isRequired, setSearchQuery: PropTypes.func.isRequired, onOpenSearch: PropTypes.func.isRequired }
