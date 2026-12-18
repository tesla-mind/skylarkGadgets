import { FiCamera, FiHeadphones, FiMonitor, FiPackage, FiPhone, FiWatch } from "react-icons/fi"
import { LuGamepad2, LuDisc3 } from "react-icons/lu"

export function ProductArtwork({ product, className = "w-full h-full" }) {
  if (product.imageUrl) return <img src={product.imageUrl} alt={product.name} className={`${className} object-contain`} />
  const type = product.thumb
  if (type === "watch") return <svg viewBox="0 0 180 140" role="img" aria-label="Smartwatch" className={className}><rect x="63" y="9" width="54" height="122" rx="20" fill="#1A2330" /><rect x="68" y="26" width="44" height="78" rx="13" fill="#E7ECF2" /><circle cx="90" cy="65" r="24" fill="#0B1526" /><circle cx="90" cy="65" r="17" fill="none" stroke="#2563EB" strokeWidth="4" /></svg>
  if (type === "headphones") return <svg viewBox="0 0 180 140" role="img" aria-label="Headphones" className={className}><path d="M44 75V60C44 28 62 12 90 12C118 12 136 28 136 60V75" fill="none" stroke="#070D17" strokeWidth="13" strokeLinecap="round" /><rect x="36" y="62" width="24" height="53" rx="12" fill="#070D17" /><rect x="120" y="62" width="24" height="53" rx="12" fill="#070D17" /><rect x="43" y="69" width="10" height="38" rx="5" fill="#1F2B3B" /><rect x="127" y="69" width="10" height="38" rx="5" fill="#1F2B3B" /></svg>
  if (type === "speaker") return <svg viewBox="0 0 180 140" role="img" aria-label="JBL speaker" className={className}><rect x="25" y="48" width="130" height="45" rx="22" fill="#070D17" /><text x="90" y="76" textAnchor="middle" fill="#DCE5F1" fontSize="18" fontFamily="Arial" fontWeight="700">JBL</text></svg>
  if (type === "airpods") return <svg viewBox="0 0 180 140" role="img" aria-label="AirPods case" className={className}><rect x="57" y="19" width="66" height="102" rx="20" fill="#EDF2F7" stroke="#CBD6E5" /><path d="M57 58H123" stroke="#CBD6E5" /><circle cx="90" cy="92" r="3" fill="#4F8F3A" /></svg>
  if (type === "iphone") return <svg viewBox="0 0 180 150" role="img" aria-label="iPhone" className={className}><defs><linearGradient id="storefront-phone-screen" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#B56A48" /><stop offset=".55" stopColor="#3A526D" /><stop offset="1" stopColor="#0B1526" /></linearGradient></defs><rect x="56" y="8" width="68" height="134" rx="16" fill="#111827" stroke="#7C8898" /><rect x="61" y="13" width="58" height="124" rx="12" fill="url(#storefront-phone-screen)" /><circle cx="78" cy="30" r="6" fill="#0B1526" /><circle cx="95" cy="30" r="6" fill="#0B1526" /><circle cx="112" cy="30" r="6" fill="#0B1526" /></svg>
  if (type === "ps5") return <svg viewBox="0 0 180 150" role="img" aria-label="PlayStation 5 console" className={className}><path d="M65 18H115L128 135H52Z" fill="#C7D1DF" /><rect x="58" y="37" width="64" height="98" rx="8" fill="#F7F9FC" /><rect x="79" y="37" width="14" height="98" rx="3" fill="#1B2635" /></svg>
  if (type === "macbook") return <svg viewBox="0 0 180 150" role="img" aria-label="MacBook" className={className}><rect x="31" y="28" width="118" height="82" rx="5" fill="#1A2637" /><rect x="36" y="33" width="108" height="72" rx="3" fill="#07101F" /><path d="M20 111H160L150 123H30Z" fill="#D4DCE7" /></svg>
  return <div className={`${className} grid place-items-center text-[#2563EB]`}><FiPackage className="w-12 h-12" aria-hidden /></div>
}

export function CategoryIcon({ type }) {
  const props = { className: "w-6 h-6", "aria-hidden": true }
  if (type === "phone") return <FiPhone {...props} />
  if (type === "laptop") return <FiMonitor {...props} />
  if (type === "console") return <LuGamepad2 {...props} />
  if (type === "game") return <LuDisc3 {...props} />
  if (type === "audio") return <FiHeadphones {...props} />
  if (type === "camera") return <FiCamera {...props} />
  if (type === "watch") return <FiWatch {...props} />
  return <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3v5M16 3v5M6 8h12v3a6 6 0 0 1-12 0V8Z" /><path d="M12 17v4" /></svg>
}
