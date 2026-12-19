import { FiCamera, FiHeadphones, FiPackage, FiPhone, FiSearch } from 'react-icons/fi'
import { LuGamepad2, LuDisc3, LuShieldCheck, LuTruck, LuMessageCircle } from 'react-icons/lu'

export function CategoryIcon({ type }) {
  const props = { className: 'w-6 h-6', 'aria-hidden': true }
  const icons = {
    phone: <FiPhone {...props} />,
    console: <LuGamepad2 {...props} />,
    game: <LuDisc3 {...props} />,
    audio: <FiHeadphones {...props} />,
    camera: <FiCamera {...props} />,
    plug: <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3v5M16 3v5M6 8h12v3a6 6 0 0 1-12 0V8Z" /><path d="M12 17v4" /></svg>,
  }
  return icons[type] || <FiPackage {...props} />
}

export function StorefrontArtwork() {
  return (
    <svg viewBox="0 0 520 340" role="img" aria-label="SkyLarksPlace architectural storefront" className="w-full h-full">
      <defs>
        <linearGradient id="store-floor" x1="0" y1="0" x2="0.8" y2="1">
          <stop stopColor="#101D33" /><stop offset="1" stopColor="#060D17" />
        </linearGradient>
        <linearGradient id="store-door" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#5A6877" /><stop offset="1" stopColor="#1A2938" />
        </linearGradient>
      </defs>
      <rect x="100" y="78" width="320" height="190" rx="2" fill="#26394B" opacity=".48" />
      <rect x="100" y="78" width="320" height="190" fill="none" stroke="#75899B" strokeOpacity=".35" />
      <rect x="110" y="88" width="300" height="35" fill="#1A2B3D" />
      <text x="260" y="111" textAnchor="middle" fill="#AFC0D2" fontSize="12" fontFamily="Arial" fontWeight="700">SkyLarksPlace</text>
      <rect x="112" y="123" width="296" height="145" fill="#1A2A3B" />
      <rect x="180" y="123" width="160" height="145" fill="url(#store-door)" />
      <rect x="196" y="139" width="128" height="129" fill="#26394A" stroke="#7C8FA1" strokeOpacity=".25" />
      <path d="M196 139H324V268H196Z" fill="none" stroke="#101D33" strokeWidth="12" />
      <path d="M112 123H180V268H112Z" fill="#26394A" />
      <path d="M340 123H408V268H340Z" fill="#26394A" />
      <path d="M112 178H180M340 178H408M112 225H180M340 225H408" stroke="#5A6B7D" strokeWidth="2" opacity=".38" />
      <path d="M70 268H450L520 340H0Z" fill="url(#store-floor)" />
      <path d="M260 268V340M180 268L110 340M340 268L410 340" stroke="#4A5A69" strokeWidth="1" opacity=".32" />
    </svg>
  )
}

export function ProductArtwork({ type, className = 'w-full h-full' }) {
  if (type === 'watch') return (
    <svg viewBox="0 0 180 140" className={className} role="img" aria-label="Smartwatch">
      <rect x="63" y="9" width="54" height="122" rx="20" fill="#1A2330" />
      <rect x="68" y="26" width="44" height="78" rx="13" fill="#E7ECF2" />
      <circle cx="90" cy="65" r="24" fill="#0B1526" />
      <circle cx="90" cy="65" r="17" fill="none" stroke="#2563EB" strokeWidth="4" />
      <circle cx="108" cy="65" r="3" fill="#2563EB" />
    </svg>
  )
  if (type === 'headphones') return (
    <svg viewBox="0 0 180 140" className={className} role="img" aria-label="Headphones">
      <path d="M44 75V60C44 28 62 12 90 12C118 12 136 28 136 60V75" fill="none" stroke="#070D17" strokeWidth="13" strokeLinecap="round" />
      <rect x="36" y="62" width="24" height="53" rx="12" fill="#070D17" /><rect x="120" y="62" width="24" height="53" rx="12" fill="#070D17" />
      <rect x="43" y="69" width="10" height="38" rx="5" fill="#1F2B3B" /><rect x="127" y="69" width="10" height="38" rx="5" fill="#1F2B3B" />
    </svg>
  )
  if (type === 'speaker') return (
    <svg viewBox="0 0 180 140" className={className} role="img" aria-label="Speaker">
      <rect x="25" y="48" width="130" height="45" rx="22" fill="#070D17" />
      <rect x="29" y="51" width="122" height="39" rx="19" fill="#111827" />
      <text x="90" y="76" textAnchor="middle" fill="#DCE5F1" fontSize="18" fontFamily="Arial" fontWeight="700">JBL</text>
    </svg>
  )
  if (type === 'airpods') return (
    <svg viewBox="0 0 180 140" className={className} role="img" aria-label="AirPods case">
      <rect x="57" y="19" width="66" height="102" rx="20" fill="#EDF2F7" stroke="#CBD6E5" />
      <path d="M57 58H123" stroke="#CBD6E5" /><circle cx="90" cy="92" r="3" fill="#4F8F3A" />
    </svg>
  )
  if (type === 'iphone') return (
    <svg viewBox="0 0 180 150" className={className} role="img" aria-label="iPhone">
      <rect x="56" y="8" width="68" height="134" rx="16" fill="#111827" stroke="#7C8898" />
      <rect x="61" y="13" width="58" height="124" rx="12" fill="url(#phone-screen)" />
      <defs><linearGradient id="phone-screen" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#B56A48" /><stop offset=".55" stopColor="#3A526D" /><stop offset="1" stopColor="#0B1526" /></linearGradient></defs>
      <circle cx="78" cy="30" r="6" fill="#0B1526" /><circle cx="95" cy="30" r="6" fill="#0B1526" /><circle cx="112" cy="30" r="6" fill="#0B1526" />
      <rect x="76" y="126" width="28" height="3" rx="2" fill="#8EA0B5" /><circle cx="90" cy="17" r="3" fill="#080D14" />
    </svg>
  )
  if (type === 'ps5') return (
    <svg viewBox="0 0 180 150" className={className} role="img" aria-label="PlayStation 5">
      <path d="M65 18H115L128 135H52Z" fill="#C7D1DF" />
      <rect x="58" y="37" width="64" height="98" rx="8" fill="#F7F9FC" />
      <rect x="79" y="37" width="14" height="98" rx="3" fill="#1B2635" />
      <path d="M72 18H108L116 37H64Z" fill="#FDFEFF" />
    </svg>
  )
  if (type === 'macbook') return (
    <svg viewBox="0 0 180 150" className={className} role="img" aria-label="MacBook">
      <rect x="31" y="28" width="118" height="82" rx="5" fill="#1A2637" />
      <rect x="36" y="33" width="108" height="72" rx="3" fill="#07101F" />
      <path d="M20 111H160L150 123H30Z" fill="#D4DCE7" />
      <rect x="72" y="111" width="36" height="4" rx="2" fill="#AAB6C6" />
    </svg>
  )
  return null
}

export function TrustIcon({ type }) {
  const props = { className: 'w-5 h-5', 'aria-hidden': true }
  if (type === 'shield') return <LuShieldCheck {...props} />
  if (type === 'truck') return <LuTruck {...props} />
  return <LuMessageCircle {...props} />
}

export function SearchIcon() { return <FiSearch className="w-5 h-5" aria-hidden /> }
