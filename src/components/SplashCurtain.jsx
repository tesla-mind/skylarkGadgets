import { useSplash } from '../hooks/useSplash.js'

export function SplashCurtain() {
  const { dismissed, dismissSplash } = useSplash()
  return (
    <div id="splash-curtain" className={dismissed ? 'dismissed' : ''} role="dialog" aria-label="Welcome to Skylark’s Place Gadgets">
      <div className="splash-grid" />
      <div className="absolute w-80 h-80 rounded-full bg-skylark-blue/30 blur-3xl pointer-events-none" />
      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        <div className="splash-gadget-drop mb-4">
          <svg className="w-24 h-24 sm:w-28 sm:h-28" viewBox="0 0 120 120" fill="none">
            <rect x="26" y="10" width="68" height="100" rx="18" fill="#1456f0" stroke="#9ec1ff" strokeWidth="2.5"/><rect x="32" y="16" width="56" height="88" rx="13" fill="#070d19"/><rect x="38" y="23" width="24" height="24" rx="8" fill="#10192b" stroke="#3b76ff" strokeWidth="1.5"/><circle cx="45" cy="30" r="4.5" fill="#9ec1ff"/><circle cx="55" cy="40" r="4.5" fill="#9ec1ff"/><circle cx="74" cy="28" r="3.5" fill="#f5a01a"/><path d="M44 74L60 56L56 70H72L56 88L60 74H44Z" fill="#d9f94b"/>
          </svg>
        </div>
        <div className="splash-wordmark"><span className="font-display text-4xl sm:text-6xl tracking-wide text-white uppercase">SKYLARK’S <span className="text-skylark-amber">PLACE</span></span></div>
        <p className="mt-2 text-xs sm:text-sm font-bold tracking-[0.22em] uppercase text-blue-200/80">Bringing the marketplace to you</p>
        <div className="splash-progress"><div className="splash-progress-bar" /></div>
        <button type="button" onClick={dismissSplash} className="mt-6 text-xs font-bold uppercase tracking-widest text-white/60 hover:text-white px-4 py-2 rounded-full border border-white/15 hover:border-white/40 transition">Enter Store →</button>
      </div>
    </div>
  )
}
SplashCurtain.propTypes = {}
