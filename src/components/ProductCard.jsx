import { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import { FiRotateCw, FiCheck } from 'react-icons/fi'
import { HardwareIcon } from './HardwareIcon.jsx'
import { formatMoney } from '../utils/formatMoney.js'
import { motion } from "framer-motion";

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
    <motion.article data-testid="product-card" className="product-card rounded-3xl overflow-hidden flex flex-col group" initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, ease: "easeOut" }}>
      <div role="button" tabIndex={0} onClick={() => onInspect(product.id)} onKeyDown={(event) => event.key === 'Enter' && onInspect(product.id)} aria-label={`Inspect and customize ${product.name}`} className="relative aspect-[5/4] p-2 sm:p-5 flex items-center justify-center cursor-pointer overflow-hidden" style={{ background: 'radial-gradient(circle at 50% 45%, rgba(20, 86, 240, 0.14), var(--surface-2) 80%)' }}>
        <span className="absolute top-2 left-2 right-10 sm:top-3 sm:left-3 sm:right-auto px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[8px] sm:text-[10px] font-extrabold uppercase tracking-wider border backdrop-blur-md" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)', color: 'var(--text)' }}>{product.tag}</span>
        <span className="absolute top-2 right-2 sm:top-3 sm:right-3 w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-xs opacity-75 group-hover:opacity-100 group-hover:scale-110 transition border" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }} title="3D Customize"><FiRotateCw /></span>
        <div className="card-svg-wrap w-20 h-20 sm:w-32 sm:h-32"><HardwareIcon type={category?.iconType || 'phone'} swatch={swatch} /></div>
      </div>
      <div className="p-2 sm:p-4 flex-1 flex flex-col gap-1 sm:gap-2">
        <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-1 sm:gap-2"><span className="min-w-0 flex-1 text-[8px] sm:text-[11px] font-extrabold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>{category?.label}</span><div className="flex shrink-0 items-center gap-1" aria-label="Color options">{swatches.slice(0, 4).map((entry) => <button type="button" key={entry.id} onClick={(event) => { event.stopPropagation(); onSelectColor(product.id, entry.id) }} aria-label={entry.name} className={`w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full border transition-transform ${entry.id === selectedColor ? 'scale-125 ring-2 ring-skylark-blue' : 'opacity-70 hover:opacity-100'}`} style={{ backgroundColor: entry.primary, borderColor: 'rgba(255,255,255,0.5)' }} />)}</div></div>
        <h3 onClick={() => onInspect(product.id)} className="font-extrabold text-xs sm:text-base leading-snug cursor-pointer hover:text-skylark-blue transition">{product.name}</h3>
        <div className="mt-auto pt-2 flex flex-wrap items-center justify-between gap-1 sm:flex-nowrap sm:gap-2"><div className="min-w-0"><span className="text-[9px] sm:text-[10px] font-bold block" style={{ color: 'var(--muted)' }}>Starting at</span><span className="text-sm sm:text-lg font-extrabold text-skylark-blue whitespace-nowrap">{formatMoney(product.price)}</span></div><button type="button" data-testid="add-button" onClick={quickAdd} className={`px-2 sm:px-3.5 py-2 sm:py-2.5 rounded-xl text-[10px] sm:text-xs font-extrabold transition-all active:scale-95 flex items-center gap-1 sm:gap-1.5 shadow-sm ${added ? 'bg-emerald-500' : ''}`} style={{ backgroundColor: added ? '#1fa855' : 'var(--navy)', color: '#fff' }}>{added ? <><FiCheck />Added</> : '+ Add'}</button></div>
      </div>
    </motion.article>
  )
}
ProductCard.propTypes = { product: PropTypes.object.isRequired, category: PropTypes.object, swatches: PropTypes.arrayOf(PropTypes.object).isRequired, selectedColor: PropTypes.string, onSelectColor: PropTypes.func.isRequired, onInspect: PropTypes.func.isRequired, onAdd: PropTypes.func.isRequired }
