function StorefrontArt() {
  return <svg viewBox="0 0 520 340" role="img" aria-label="SkyLarksPlace storefront" className="h-full w-full">
    <defs><linearGradient id="store-floor" x1="0" y1="0" x2=".8" y2="1"><stop stopColor="#101D33" /><stop offset="1" stopColor="#060D17" /></linearGradient><linearGradient id="store-door" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#5A6877" /><stop offset="1" stopColor="#1A2938" /></linearGradient></defs>
    <g id="storefront-outer-wall">
      <rect x="100" y="78" width="320" height="190" fill="#26394B" opacity=".48" stroke="#75899B" strokeOpacity=".35" />
    </g>
    <g id="storefront-sign-header">
      <rect x="110" y="88" width="300" height="35" fill="#1A2B3D" />
      <text x="260" y="111" textAnchor="middle" fill="#AFC0D2" fontSize="12" fontFamily="Arial" fontWeight="700">SkyLarksPlace</text>
    </g>
    <g id="storefront-central-doorway">
      <rect x="112" y="123" width="296" height="145" fill="#1A2A3B" />
      <path d="M180 123H340V268H180Z" fill="url(#store-door)" />
      <path d="M196 139H324V268H196Z" fill="#26394A" stroke="#101D33" strokeWidth="12" />
    </g>
    <g id="storefront-interior-shelf-lines">
      <path d="M112 178H180M340 178H408M112 225H180M340 225H408" stroke="#5A6B7D" strokeWidth="2" opacity=".38" />
    </g>
    <g id="storefront-perspective-floor">
      <path d="M70 268H450L520 340H0Z" fill="url(#store-floor)" />
    </g>
  </svg>
}

export default function Hero() {
  return (
    <section id="top" className="relative min-h-[560px] overflow-hidden bg-gradient-to-b from-[#4A5A69] via-[#1B2735] to-[#0B1526] text-white">
      <div className="absolute bottom-0 left-0 right-0 h-[38%] [clip-path:polygon(17%_100%,83%_100%,100%_0,0_0)] bg-[#101D33]" />
      <div aria-hidden="true" className="pointer-events-none select-none absolute inset-0 z-0 overflow-hidden">
        <div className="absolute inset-y-0 left-[28%] w-[110%] opacity-[0.52] sm:left-auto sm:right-0 sm:w-[55%] sm:opacity-[0.58] lg:w-[78%] lg:opacity-[0.55]">
          <StorefrontArt />
        </div>
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-[#0B1526]/90 via-[#1B2735]/50 to-transparent" />
      <div className="relative z-10 mx-auto grid min-h-[560px] max-w-[1280px] items-center gap-4 px-6 sm:px-10 lg:grid-cols-[44%_56%] lg:px-10">
        <div className="py-12 lg:py-0">
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F5C518]"><span className="h-2 w-2 rounded-full bg-[#F5C518]" />A DIFFERENT KIND OF TECH STORE</p>
          <h1 className="mt-5 text-[50px] font-semibold leading-[1.08] tracking-[-0.025em] sm:text-[66px] lg:text-[76px]">Come on in.<br />Your next<br /><span className="text-[#F5C518]">favourite is<br />inside.</span></h1>
          <p className="mt-6 text-sm font-normal leading-relaxed text-slate-200 sm:text-base">Thoughtful tech. Hands-on discovery.<br />The good stuff, all in one place.</p>
        </div>
      </div>
    </section>
  )
}
