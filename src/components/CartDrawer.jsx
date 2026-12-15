import { useState } from 'react'
import PropTypes from 'prop-types'
import { FiX, FiMinus, FiPlus } from 'react-icons/fi'
import { useCartStore } from '../store/useCartStore.js'
import { useCatalogStore } from '../store/useCatalogStore.js'
import { useEscapeKey } from '../hooks/useEscapeKey.js'
import { HardwareIcon } from './HardwareIcon.jsx'
import { formatMoney } from '../utils/formatMoney.js'
import { buildWhatsAppMessage } from '../utils/whatsapp.js'

export function CartItem({ line, onChangeQty }) {
  if (!line.product) return null
  return (
    <li className="py-3.5 flex items-center gap-3">
      <div className="w-14 h-14 rounded-2xl p-2 shrink-0 flex items-center justify-center border" style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--line)' }}>
        <HardwareIcon type={line.categoryIcon} swatch={line.swatch} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-extrabold text-sm truncate">{line.product.name}</div>
        <div className="text-[11px] font-bold" style={{ color: 'var(--muted)' }}>{line.swatch?.name} • {line.spec?.label}</div>
        <div className="text-sm font-extrabold text-skylark-blue mt-0.5">{formatMoney(line.unitPrice)}</div>
      </div>
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => onChangeQty(line.key, -1)} aria-label="Decrease quantity" className="w-7 h-7 rounded-full border flex items-center justify-center font-extrabold text-sm hover:border-skylark-blue" style={{ borderColor: 'var(--line)' }}><FiMinus /></button>
        <span className="text-xs font-extrabold w-4 text-center">{line.qty}</span>
        <button type="button" onClick={() => onChangeQty(line.key, 1)} aria-label="Increase quantity" className="w-7 h-7 rounded-full border flex items-center justify-center font-extrabold text-sm hover:border-skylark-blue" style={{ borderColor: 'var(--line)' }}><FiPlus /></button>
      </div>
    </li>
  )
}
CartItem.propTypes = { line: PropTypes.object.isRequired, onChangeQty: PropTypes.func.isRequired }

export function PromoCodeInput({ onApply, message, valid }) {
  const [code, setCode] = useState('')
  return (
    <div>
      <div className="flex gap-2">
        <input data-testid="promo-input" value={code} onChange={(event) => setCode(event.target.value)} type="text" placeholder="Promo code (try SKYLARK10)" className="flex-1 px-3.5 py-2 text-xs font-bold rounded-xl border outline-none uppercase" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)', color: 'var(--text)' }} />
        <button type="button" onClick={() => onApply(code)} className="px-4 py-2 rounded-xl text-xs font-extrabold bg-skylark-navy text-white hover:bg-skylark-blue transition">Apply</button>
      </div>
      {message && <p data-testid="promo-message" className={`text-xs font-bold mt-2 ${valid ? 'text-emerald-400' : 'text-skylark-amber'}`}>{message}</p>}
    </div>
  )
}
PromoCodeInput.propTypes = { onApply: PropTypes.func.isRequired, message: PropTypes.string, valid: PropTypes.bool }

export function CartSummary({ totals }) {
  return (
    <div className="space-y-1 text-sm">
      <div className="flex justify-between" style={{ color: 'var(--muted)' }}><span>Subtotal</span><span>{formatMoney(totals.subtotal)}</span></div>
      {totals.discount > 0 && <div className="flex justify-between text-emerald-400 font-bold"><span>Promo Discount</span><span>-{formatMoney(totals.discount)}</span></div>}
      <div className="flex justify-between" style={{ color: 'var(--muted)' }}><span>Express Delivery</span><span className="text-emerald-400 font-bold">Free</span></div>
      <div data-testid="cart-total" className="flex justify-between text-lg font-extrabold pt-2 border-t" style={{ borderColor: 'var(--line)' }}><span>Total</span><span className="text-skylark-blue">{formatMoney(totals.total)}</span></div>
    </div>
  )
}
CartSummary.propTypes = { totals: PropTypes.shape({ subtotal: PropTypes.number, discount: PropTypes.number, total: PropTypes.number }).isRequired }

export function CartDrawer() {
  const cart = useCartStore()
  const catalog = useCatalogStore()
  useEscapeKey(() => { if (cart.drawerOpen) cart.closeDrawer() })
  const totals = cart.getTotals(catalog.products, catalog.swatches)
  const message = buildWhatsAppMessage(totals.lines, totals.total)
  const whatsappUrl = totals.lines.length
    ? `https://wa.me/2349030084125?text=${encodeURIComponent(message)}`
    : '#'

  if (!cart.drawerOpen) return null
  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" onClick={cart.closeDrawer} />
      <aside aria-label="Your shopping bag" className="fixed top-0 bottom-0 right-0 z-50 w-full max-w-md border-l shadow-2xl flex flex-col" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)', color: 'var(--text)' }}>
        <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--line)' }}>
          <div className="flex items-center gap-2"><h2 className="font-display text-2xl uppercase tracking-wide">Your Bag</h2><span data-testid="drawer-count" className="px-2.5 py-0.5 text-xs rounded-full bg-skylark-blue text-white font-extrabold">{totals.itemCount}</span></div>
          <button type="button" onClick={cart.closeDrawer} aria-label="Close bag" className="w-9 h-9 rounded-full flex items-center justify-center text-2xl font-bold hover:bg-white/10"><FiX /></button>
        </div>
        <div className="flex-1 flex flex-col overflow-hidden">
          <ul className="flex-1 overflow-y-auto px-5 divide-y" style={{ borderColor: 'var(--line)' }}>
            {totals.lines.length ? totals.lines.map((line) => {
              const key = `${line.productId}|${line.colorId}|${line.specId}`
              const category = catalog.categories.find((entry) => entry.id === line.product.categoryId)
              return <CartItem key={key} line={{ ...line, key, categoryIcon: category?.iconType }} onChangeQty={cart.changeQty} />
            }) : (
              <li className="py-12 text-center space-y-2">
                <div className="text-3xl">🛍️</div>
                <p className="font-extrabold text-sm">Your Skylark bag is empty</p>
                <p className="text-xs" style={{ color: 'var(--muted)' }}>Tap any gadget to customize color &amp; specs or add directly to your bag.</p>
              </li>
            )}
          </ul>
          <div className="p-5 border-t space-y-3" style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--line)' }}>
            <PromoCodeInput onApply={cart.applyPromo} message={cart.promo.message} valid={cart.promo.valid} />
            <CartSummary totals={totals} />
            <a href={whatsappUrl} target="_blank" rel="noopener" aria-disabled={!totals.lines.length} className="block w-full py-3 px-5 rounded-2xl font-extrabold text-sm text-center bg-[#1fa855] hover:bg-[#199148] text-white transition aria-disabled:opacity-40 aria-disabled:pointer-events-none">Order via WhatsApp Chat</a>
          </div>
        </div>
      </aside>
    </>
  )
}
CartDrawer.propTypes = {}
