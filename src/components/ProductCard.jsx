import { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import { FiRotateCw, FiCheck } from 'react-icons/fi'
import { HardwareIcon } from './HardwareIcon.jsx'
import { formatMoney } from '../utils/formatMoney.js'

export function ProductCard({ product, category, swatches, selectedColor, onSelectColor, onInspect, onAdd }) {
  const [added, setAdded] = useState(false)
  useEffect(() => () => setAdded(false), [])
  const quickAdd = () => {
    onAdd(product.id, selectedColor || swatches[0].id, product.specs[0].id)
    setAdded(true)
    window.setTimeout(() => setAdded(false), 900)
  }
  const swatch = swatches.find((entry) => entry.id === selectedColor) || swatches[0]
  return (
    <article data-testid="product-card" className="product-card rounded-3xl overflow-hidden flex flex-col group">
      <div role="button" tabIndex={0} onClick={() => onInspect(product.id)} onKeyDown={(event) => event.key === 'Enter' && onInspect(product.id)} aria-label={`Inspect and customize ${product.name}`} className="relative aspect-[5/4] p-5 flex items-center justify-center cursor-pointer overflow-hidden" style={{ background: 'radial-gradient(circle at 50% 45%, rgba(20, 86, 240, 0.14), var(--surface-2) 80%)' }}>
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider border backdrop-blur-md" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)', color: 'var(--text)' }}>{product.tag}</span>
        <span className="absolute top-3 right-3 w-7 h-7 rounded-full flex items-center justify-center text-xs opacity-75 group-hover:opacity-100 group-hover:scale-110 transition border" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }} title="3D Customize"><FiRotateCw /></span>
        <div className="card-svg-wrap w-28 h-28 sm:w-32 sm:h-32"><HardwareIcon type={category?.iconType || 'phone'} swatch={swatch} /></div>
      </div>
      <div className="p-4 flex-1 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2"><span className="text-[11px] font-extrabold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>{category?.label}</span><div className="flex items-center gap-1" aria-label="Color options">{swatches.slice(0, 4).map((entry) => <button type="button" key={entry.id} onClick={(event) => { event.stopPropagation(); onSelectColor(product.id, entry.id) }} aria-label={entry.name} className={`w-3.5 h-3.5 rounded-full border transition-transform ${entry.id === selectedColor ? 'scale-125 ring-2 ring-skylark-blue' : 'opacity-70 hover:opacity-100'}`} style={{ backgroundColor: entry.primary, borderColor: 'rgba(255,255,255,0.5)' }} />)}</div></div>
        <h3 onClick={() => onInspect(product.id)} className="font-extrabold text-base leading-snug cursor-pointer hover:text-skylark-blue transition">{product.name}</h3>
        <div className="mt-auto pt-2 flex items-center justify-between gap-2"><div><span className="text-[10px] font-bold block" style={{ color: 'var(--muted)' }}>Starting at</span><span className="text-lg font-extrabold text-skylark-blue">{formatMoney(product.price)}</span></div><button type="button" data-testid="add-button" onClick={quickAdd} className={`px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition-all active:scale-95 flex items-center gap-1.5 shadow-sm ${added ? 'bg-emerald-500' : ''}`} style={{ backgroundColor: added ? '#1fa855' : 'var(--navy)', color: '#fff' }}>{added ? <><FiCheck />Added</> : '+ Add'}</button></div>
      </div>
    </article>
  )
}
ProductCard.propTypes = { product: PropTypes.object.isRequired, category: PropTypes.object, swatches: PropTypes.arrayOf(PropTypes.object).isRequired, selectedColor: PropTypes.string, onSelectColor: PropTypes.func.isRequired, onInspect: PropTypes.func.isRequired, onAdd: PropTypes.func.isRequired }
