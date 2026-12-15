import PropTypes from 'prop-types'
import { FiArrowDown, FiRotateCw, FiSmartphone, FiMonitor } from 'react-icons/fi'
import { FaWhatsapp } from 'react-icons/fa'
import { HardwareIcon } from './HardwareIcon.jsx'
import { useTilt } from '../hooks/useTilt.js'
import { useInspectStore } from '../store/useInspectStore.js'
import { formatMoney } from '../utils/formatMoney.js'

export function TrustPills() {
  return <div className="flex flex-wrap gap-2 pt-2"><span className="px-3.5 py-1.5 rounded-full text-xs font-extrabold border" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}>✓ Verified Quality</span><span className="px-3.5 py-1.5 rounded-full text-xs font-extrabold border" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}>⚡ 24–48h Nationwide</span><span className="px-3.5 py-1.5 rounded-full text-xs font-extrabold border" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}>🛡️ Warranty Backed</span><span className="px-3.5 py-1.5 rounded-full text-xs font-extrabold border" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}>💳 Pay on Delivery</span></div>
}
TrustPills.propTypes = {}

export function Hero({ featured, shelfProducts, dispatchText, whatsappNumber }) {
  const tilt = useTilt()
  const openInspect = useInspectStore((state) => state.openInspect)
  return (
    <section id="top" className="relative overflow-hidden border-b" style={{ borderColor: 'var(--line)' }}>
      <div className="portal-glow absolute inset-0 pointer-events-none" />
      <div className="max-w-6xl mx-auto px-4 py-10 sm:py-16 grid lg:grid-cols-12 gap-8 lg:gap-10 items-center relative z-10">
        <div className="lg:col-span-7 space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-extrabold tracking-wider uppercase" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)', color: 'var(--amber)' }}><span className="w-2 h-2 rounded-full bg-skylark-amber animate-ping" />A Different Kind of Tech Store</div>
          <h1 className="font-display text-5xl sm:text-7xl lg:text-[82px] leading-[0.94] uppercase tracking-tight" style={{ color: 'var(--text)' }}>Come on in.<br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-skylark-blue via-blue-400 to-skylark-amber">Your next favourite</span><br />is inside.</h1>
          <p className="text-base sm:text-lg max-w-xl leading-relaxed" style={{ color: 'var(--muted)' }}>Bringing the marketplace to you. Verified UK used &amp; brand-new phones, MacBooks, audio gear, and power accessories—tested, boxed, and delivered nationwide within <strong style={{ color: 'var(--text)' }}>3-4 days</strong>.</p>
          <div className="flex flex-wrap items-center gap-3 pt-1"><a href="#products" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full font-extrabold text-sm shadow-xl shadow-skylark-blue/30 transition hover:-translate-y-0.5" style={{ backgroundColor: 'var(--accent-pop)', color: 'var(--accent-pop-text)' }}>Browse the good stuff <FiArrowDown /></a><a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noopener" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full font-extrabold text-sm border transition hover:border-emerald-500" style={{ backgroundColor: 'var(--surface)', color: 'var(--text)', borderColor: 'var(--line)' }}><FaWhatsapp className="text-emerald-500" />Chat on WhatsApp</a></div>
          <TrustPills />
        </div>
        <div className="lg:col-span-5 spatial-stage">
          <div ref={tilt.ref} onMouseMove={tilt.onMouseMove} onMouseLeave={tilt.reset} style={{ ...tilt.style, background: 'linear-gradient(145deg, #0b2559 0%, #09152e 60%, #132c63 100%)', borderColor: 'rgba(255,255,255,0.16)' }} className="spatial-card-3d relative rounded-3xl p-6 sm:p-7 border shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between text-xs font-bold text-blue-200/80 mb-4"><span className="px-2.5 py-1 rounded-full bg-white/10 text-skylark-volt uppercase tracking-wider">Flagship Drop</span><span className="font-mono text-white/90">{dispatchText}</span></div>
            <div className="relative rounded-2xl p-5 border border-white/10 bg-gradient-to-b from-skylark-blue/20 to-black/40 flex flex-col items-center justify-center min-h-[255px]">
              <div className="absolute inset-x-8 top-3 bottom-3 border-x border-t border-skylark-amber/40 rounded-t-2xl pointer-events-none" /><div className="text-[10px] font-extrabold tracking-[0.28em] text-skylark-amber uppercase mb-2">SKYLARKS PLACE</div>
              <div className="float-slow w-44 h-44 flex items-center justify-center cursor-pointer" title="Click to customize in 3D">{featured && <HardwareIcon type="phone" swatch={{ primary: '#1456f0', dark: '#0b2559', accent: '#f5a01a', glow: '#9ec1ff' }} />}</div>
              {featured && <button type="button" onClick={() => openInspect(featured.id)} className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md text-white text-xs font-extrabold border border-white/20 transition"><FiRotateCw />Inspect {featured.name.replace(' 256GB', '')} in 3D</button>}
            </div>
            <div className="grid grid-cols-2 gap-3 mt-4">
              {shelfProducts.map((product, index) => (
                <button type="button" key={product.id} onClick={() => openInspect(product.id)} className="text-left p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-skylark-blue/30 flex items-center justify-center shrink-0 text-lg">{index === 0 ? <FiSmartphone /> : <FiMonitor />}</div>
                  <div className="min-w-0"><div className="text-xs font-extrabold text-white truncate">{product.name.replace(' 128GB', '').replace(' 13-inch M2', '')}</div><div className={`text-xs font-bold ${index === 0 ? 'text-skylark-amber' : 'text-skylark-volt'}`}>{formatMoney(product.price)}</div></div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
Hero.propTypes = { featured: PropTypes.object, shelfProducts: PropTypes.arrayOf(PropTypes.object).isRequired, dispatchText: PropTypes.string.isRequired, whatsappNumber: PropTypes.string.isRequired }
