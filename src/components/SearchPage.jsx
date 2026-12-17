import { useState } from 'react'
import PropTypes from 'prop-types'
import { FiArrowLeft, FiSearch } from 'react-icons/fi'
import { ProductCard } from './ProductCard.jsx'
import { categoriesMock } from '../mocks/categories.mock.js'
import { productsMock } from '../mocks/products.mock.js'
import { swatchesMock } from '../mocks/swatches.mock.js'
import { filterProducts } from '../utils/filterProducts.js'

export function SearchPage({ initialQuery = '', onBack, cardColors, onSelectColor, onInspect, onAdd }) {
  const [query, setQuery] = useState(initialQuery)
  const products = filterProducts(productsMock, { query })

  const handleSubmit = (event) => {
    event.preventDefault()
    setQuery((currentQuery) => currentQuery.trim())
  }

  return (
    <main className="min-h-screen max-w-6xl mx-auto px-4 py-4 sm:py-8">
      <div className="flex items-center gap-3 mb-6">
        <button type="button" onClick={onBack} aria-label="Back to store" className="w-10 h-10 rounded-full border flex items-center justify-center" style={{ backgroundColor: 'var(--surface-2)', color: 'var(--text)', borderColor: 'var(--line)' }}><FiArrowLeft /></button>
        <h1 className="font-display text-2xl sm:text-3xl uppercase tracking-tight" style={{ color: 'var(--text)' }}>Search gadgets</h1>
      </div>
      <form className="relative mb-6 sm:mb-8" onSubmit={handleSubmit}>
        <FiSearch className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--muted)' }} />
        <input autoFocus type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search iPhone, MacBook, AirPods, Mi-Fi..." aria-label="Search gadgets"
          className="w-full pl-10 pr-4 py-3 sm:py-4 text-sm sm:text-base rounded-full border outline-none transition focus:ring-2 focus:ring-skylark-blue"
          style={{ backgroundColor: 'var(--bg)', color: 'var(--text)', borderColor: 'var(--line)' }} />
      </form>
      <p className="text-sm font-bold mb-4" style={{ color: 'var(--muted)' }}>Showing {products.length} gadget{products.length === 1 ? '' : 's'}</p>
      {products.length === 0 ? (
        <p className="rounded-3xl border p-8 text-center font-bold" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)', color: 'var(--muted)' }}>No gadgets match “{query}”. Try another search.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-5">
          {products.map((product) => {
            const selectedColor = cardColors[product.id] || swatchesMock[0]?.id

            return (
              <ProductCard
                key={product.id}
                product={product}
                category={categoriesMock.find((category) => category.id === product.categoryId)}
                swatches={swatchesMock}
                selectedColor={selectedColor}
                onSelectColor={onSelectColor}
                onInspect={(productId) => onInspect(productId, selectedColor)}
                onAdd={onAdd}
              />
            )
          })}
        </div>
      )}
    </main>
  )
}

SearchPage.propTypes = {
  initialQuery: PropTypes.string,
  onBack: PropTypes.func.isRequired,
  cardColors: PropTypes.object.isRequired,
  onSelectColor: PropTypes.func.isRequired,
  onInspect: PropTypes.func.isRequired,
  onAdd: PropTypes.func.isRequired,
}
