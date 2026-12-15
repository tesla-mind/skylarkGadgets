import PropTypes from 'prop-types'

export function CategoryChips({ categories, activeCategory, onChange }) {
  const chips = [{ id: 'all', label: 'All gadgets' }, ...categories]
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6" role="tablist" aria-label="Gadget categories">
      {chips.map((category) => {
        const active = category.id === activeCategory
        return <button type="button" key={category.id} role="tab" aria-selected={active} onClick={() => onChange(category.id)} className="shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold border transition-all duration-200" style={{ backgroundColor: active ? 'var(--accent-pop)' : 'var(--surface)', color: active ? 'var(--accent-pop-text)' : 'var(--text)', borderColor: active ? 'transparent' : 'var(--line)' }}>{category.label}</button>
      })}
    </div>
  )
}
CategoryChips.propTypes = { categories: PropTypes.arrayOf(PropTypes.object).isRequired, activeCategory: PropTypes.string.isRequired, onChange: PropTypes.func.isRequired }
