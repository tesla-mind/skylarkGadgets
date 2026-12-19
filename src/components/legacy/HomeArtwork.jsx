import { FiSearch } from 'react-icons/fi'
import { LuShieldCheck, LuTruck, LuMessageCircle } from 'react-icons/lu'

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

export function TrustIcon({ type }) {
  const props = { className: 'w-5 h-5', 'aria-hidden': true }
  if (type === 'shield') return <LuShieldCheck {...props} />
  if (type === 'truck') return <LuTruck {...props} />
  return <LuMessageCircle {...props} />
}

export function SearchIcon() { return <FiSearch className="w-5 h-5" aria-hidden /> }
