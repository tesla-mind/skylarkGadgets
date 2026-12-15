import PropTypes from 'prop-types'
import { FiX, FiMaximize2, FiCheck } from 'react-icons/fi'
import { HardwareIcon } from './HardwareIcon.jsx'
import { useInspectStore } from '../store/useInspectStore.js'
import { useCatalogStore } from '../store/useCatalogStore.js'
import { useCartStore } from '../store/useCartStore.js'
import { useDragTilt } from '../hooks/useDragTilt.js'
import { useEscapeKey } from '../hooks/useEscapeKey.js'
import { formatMoney } from '../utils/formatMoney.js'

export function InspectStage({ product, swatch, contextView }) {
  const tilt = useDragTilt()
  return (
    <div ref={tilt.ref} onPointerDown={tilt.onPointerDown} onPointerMove={tilt.onPointerMove} onPointerUp={tilt.onPointerUp} className="inspect-stage relative rounded-2xl border overflow-hidden flex flex-col items-center justify-center min-h-[250px] sm:min-h-[280px] p-6" style={{ background: 'radial-gradient(circle at 50% 45%, rgba(20, 86, 240, 0.22), var(--surface-2) 75%)', borderColor: 'var(--line)' }}>
      {contextView && <div className="absolute inset-0 pointer-events-none flex items-end justify-center"><svg className="w-full h-full opacity-40" viewBox="0 0 400 260" fill="none"><rect x="20" y="195" width="360" height="55" rx="14" fill="#1456f0" fillOpacity="0.25"/><circle cx="85" cy="175" r="18" fill="#f5a01a" fillOpacity="0.35"/><rect x="285" y="150" width="60" height="45" rx="8" fill="#3b76ff" fillOpacity="0.3"/><text x="200" y="226" textAnchor="middle" fill="currentColor" fontSize="11" fontWeight="800" letterSpacing="2">REAL-WORLD DESK &amp; HAND SCALE PREVIEW</text></svg></div>}
      <div className="inspect-object w-48 h-48 sm:w-56 sm:h-56 flex items-center justify-center" style={{ transform: `rotateX(${tilt.rotation.x}deg) rotateY(${tilt.rotation.y}deg) scale(1)` }}><HardwareIcon type={product.categoryIcon} swatch={swatch} /></div>
      <div className="mt-3 flex items-center gap-3 text-[11px] font-bold" style={{ color: 'var(--muted)' }}><span>↔ Drag or move cursor to tilt 3D</span><button type="button" onClick={tilt.reset} className="underline hover:text-skylark-blue">Reset angle</button></div>
    </div>
  )
}
InspectStage.propTypes = { product: PropTypes.object.isRequired, swatch: PropTypes.object.isRequired, contextView: PropTypes.bool.isRequired }

export function ColorSwatches({ swatches, selectedId, onSelect }) {
  return <div className="flex items-center gap-2.5 flex-wrap">{swatches.map((swatch) => { const active = swatch.id === selectedId; return <button type="button" key={swatch.id} onClick={() => onSelect(swatch.id)} className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-transform ${active ? 'scale-110 border-skylark-blue shadow-md' : 'border-transparent opacity-80 hover:opacity-100'}`} style={{ backgroundColor: swatch.primary }} title={swatch.name} aria-label={swatch.name}>{active && <span className="w-2.5 h-2.5 rounded-full bg-white shadow" />}</button> })}</div>
}
ColorSwatches.propTypes = { swatches: PropTypes.arrayOf(PropTypes.object).isRequired, selectedId: PropTypes.string.isRequired, onSelect: PropTypes.func.isRequired }

export function SpecPills({ specs, selectedId, onSelect }) {
  return <div className="grid grid-cols-3 gap-2.5">{specs.map((spec) => { const active = spec.id === selectedId; return <button type="button" key={spec.id} onClick={() => onSelect(spec.id)} className="p-2.5 rounded-xl border text-center transition" style={{ backgroundColor: active ? 'var(--surface-2)' : 'var(--bg)', borderColor: active ? 'var(--blue)' : 'var(--line)' }}><div className="text-xs font-extrabold">{spec.label}</div><div className="text-[11px] font-bold mt-0.5" style={{ color: 'var(--muted)' }}>{spec.delta === 0 ? 'Included' : spec.delta > 0 ? `+${formatMoney(spec.delta)}` : formatMoney(spec.delta)}</div></button> })}</div>
}
SpecPills.propTypes = { specs: PropTypes.arrayOf(PropTypes.object).isRequired, selectedId: PropTypes.string.isRequired, onSelect: PropTypes.func.isRequired }

export function InspectModal() {
  const inspect = useInspectStore()
  const { products, categories, swatches, cardColors, setCardColor } = useCatalogStore()
  const addItem = useCartStore((state) => state.addItem)
  const openDrawer = useCartStore((state) => state.openDrawer)
  useEscapeKey(() => { if (inspect.open) inspect.close() })
  if (!inspect.open) return null
  const product = products.find((entry) => entry.id === inspect.productId)
  if (!product) return null
  const category = categories.find((entry) => entry.id === product.categoryId)
  const colorId = inspect.colorId || cardColors[product.id] || swatches[0]?.id
  const swatch = swatches.find((entry) => entry.id === colorId) || swatches[0]
  const specId = inspect.specId || product.specs[0].id
  const spec = product.specs.find((entry) => entry.id === specId) || product.specs[0]
  const price = product.price + spec.delta
  const selectColor = (id) => { inspect.setColor(id); setCardColor(product.id, id) }
  const add = () => { addItem(product.id, colorId, spec.id); inspect.setAdded(true) }
  return (
    <div data-testid="inspect-modal" className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-md" role="dialog" aria-modal="true" aria-labelledby="inspect-title">
      <div className="relative w-full max-w-2xl rounded-3xl border shadow-2xl overflow-hidden max-h-[92vh] flex flex-col" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)', color: 'var(--text)' }}>
        <div className="flex items-center justify-between px-5 py-3.5 border-b" style={{ borderColor: 'var(--line)' }}>
          <div className="flex items-center gap-2"><span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase bg-skylark-blue text-white">{product.tag}</span><span className="text-xs font-bold" style={{ color: 'var(--muted)' }}>{category?.label}</span></div>
          <div className="flex items-center gap-2"><button type="button" onClick={inspect.toggleContextView} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-extrabold border transition" style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--line)' }}><FiMaximize2 /> {inspect.contextView ? 'Studio View' : 'In-Hand View'}</button><button type="button" onClick={inspect.close} aria-label="Close product preview" className="w-9 h-9 rounded-full flex items-center justify-center text-xl font-bold border hover:border-skylark-blue transition" style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--line)' }}><FiX /></button></div>
        </div>
        <div className="overflow-y-auto p-5 sm:p-6 space-y-6">
          <InspectStage product={{ ...product, categoryIcon: category?.iconType }} swatch={swatch} contextView={inspect.contextView} />
          <div><div className="flex items-center justify-between mb-2"><span className="text-xs font-extrabold uppercase tracking-wider" style={{ color: 'var(--muted)' }}>Finish / Color</span><span className="text-xs font-extrabold text-skylark-blue">{swatch.name}</span></div><ColorSwatches swatches={swatches} selectedId={colorId} onSelect={selectColor} /></div>
          <div className="flex flex-wrap items-start justify-between gap-4 border-t pt-4" style={{ borderColor: 'var(--line)' }}><div><h3 id="inspect-title" className="text-xl sm:text-2xl font-extrabold leading-tight">{product.name}</h3><div className="flex items-center gap-2 mt-1 text-xs font-bold" style={{ color: 'var(--muted)' }}><span className="text-skylark-amber">★★★★★ 4.9</span><span>•</span><span>In Stock • Lagos &amp; Nationwide</span></div></div><div className="text-right"><div className="text-2xl sm:text-3xl font-extrabold text-skylark-blue">{formatMoney(price)}</div><div className="text-[11px] font-bold" style={{ color: 'var(--muted)' }}>Includes warranty &amp; receipt</div></div></div>
          <div><span className="text-xs font-extrabold uppercase tracking-wider block mb-2" style={{ color: 'var(--muted)' }}>Select Option / Bundle</span><SpecPills specs={product.specs} selectedId={spec.id} onSelect={inspect.setSpec} /></div>
          <div className="pt-1 flex gap-3"><button type="button" onClick={add} className="flex-1 py-4 px-6 rounded-2xl font-extrabold text-base shadow-xl transition-all duration-200 flex items-center justify-center gap-2 active:scale-[0.98]" style={{ backgroundColor: 'var(--accent-pop)', color: 'var(--accent-pop-text)' }}>{inspect.added ? <><FiCheck /> Added to Bag</> : `Add to Bag • ${formatMoney(price)}`}</button>{inspect.added && <button type="button" onClick={() => { inspect.close(); openDrawer() }} className="py-4 px-5 rounded-2xl font-extrabold text-sm border transition hover:border-skylark-blue" style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--line)' }}>Open Bag →</button>}</div>
        </div>
      </div>
    </div>
  )
}
