import PropTypes from 'prop-types'
import { ProductCard } from './ProductCard.jsx'
import { EmptyResults } from './EmptyResults.jsx'
import { CategoryChips } from './CategoryChips.jsx'

export function ProductGrid({ products, categories, swatches, cardColors, searchQuery, activeCategory, onCategoryChange, onSelectColor, onInspect, onAdd, onReset }) {
  return (
    <main id="products" className="max-w-6xl mx-auto px-4 py-10 sm:py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6"><div><span className="text-xs font-extrabold uppercase tracking-[0.2em] text-skylark-blue">Inside The Store • Tap Any Gadget To Customize</span><h2 className="font-display text-3xl sm:text-5xl uppercase tracking-tight mt-1" style={{ color: 'var(--text)' }}>Shop Gadgets</h2></div><p className="text-sm font-bold" style={{ color: 'var(--muted)' }}>Showing {products.length} verified find{products.length === 1 ? '' : 's'}</p></div>
      <CategoryChips categories={categories} activeCategory={activeCategory} onChange={onCategoryChange} />
      {products.length === 0 ? <EmptyResults query={searchQuery} onReset={onReset} /> : (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-5">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              category={categories.find((category) => category.id === product.categoryId)}
              swatches={swatches}
              selectedColor={cardColors[product.id] || swatches[0]?.id}
              onSelectColor={onSelectColor}
              onInspect={onInspect}
              onAdd={onAdd}
            />
          ))}
        </div>
      )}
    </main>
  )
}
ProductGrid.propTypes = { products: PropTypes.arrayOf(PropTypes.object).isRequired, categories: PropTypes.arrayOf(PropTypes.object).isRequired, swatches: PropTypes.arrayOf(PropTypes.object).isRequired, cardColors: PropTypes.object.isRequired, searchQuery: PropTypes.string.isRequired, activeCategory: PropTypes.string.isRequired, onCategoryChange: PropTypes.func.isRequired, onSelectColor: PropTypes.func.isRequired, onInspect: PropTypes.func.isRequired, onAdd: PropTypes.func.isRequired, onReset: PropTypes.func.isRequired }
