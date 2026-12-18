import { useState } from "react"
import { FiCamera, FiHeadphones, FiMonitor, FiPhone, FiWatch } from "react-icons/fi"
import { LuGamepad2, LuDisc3 } from "react-icons/lu"

export function ProductArtwork({ product, className = "w-full h-full" }) {
  if (product.imageUrl) {
    return <ProductImage key={product.imageUrl} product={product} className={className} />
  }

  return <ProductFallback product={product} className={className} />
}

function ProductImage({ product, className }) {
  const [imgError, setImgError] = useState(false)
  if (imgError) return <ProductFallback product={product} className={className} />
  return <img src={product.imageUrl} alt={product.name} loading="lazy" onError={() => setImgError(true)} className="h-full w-full object-contain" />
}

function ProductFallback({ product, className }) {
  const name = product.name.toLowerCase()
  let icon = "package"
  if (product.category === "phones") icon = "smartphone"
  else if (product.category === "laptops") icon = "laptop"
  else if (product.category === "gaming-consoles") icon = "gamepad"
  else if (product.category === "games") icon = "disc"
  else if (product.category === "cameras") icon = "camera"
  else if (product.category === "wearables") icon = "watch"
  else if (product.category === "audio") {
    if (/earbuds|airpods|wf-1000|tws/.test(name)) icon = "earbuds"
    else if (/speaker|charge|nest|boom/.test(name)) icon = "speaker"
    else icon = "headphones"
  } else if (product.category === "accessories") {
    if (/cable|adapter|hub/.test(name)) icon = "plug"
    else if (/power.?bank|charger|anker|battery/.test(name)) icon = "battery"
  }

  const darkWell = ["#0b1526", "#101d33"].includes(product.bg?.toLowerCase())
  const yellowWell = product.bg?.toLowerCase() === "#f5c518"
  const badgeStyle = darkWell
    ? "bg-white/10 text-[#F5C518]"
    : yellowWell
      ? "bg-[#0B1526]/10 text-[#0B1526]"
      : "bg-white text-[#2563EB]"

  return <div className={`${className} grid place-items-center`}>
    <span className={`grid h-20 w-20 place-items-center rounded-2xl ${badgeStyle}`}>
      <FallbackIcon name={icon} />
    </span>
  </div>
}

function FallbackIcon({ name }) {
  const paths = {
    smartphone: <><rect x="7" y="2" width="10" height="20" rx="2" /><path d="M11 18h2" /></>,
    laptop: <><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M2 20h20l-1-3H3l-1 3Z" /></>,
    gamepad: <><path d="M6 9h12a4 4 0 0 1 3.8 5l-1 3a2 2 0 0 1-3.3 1l-2.2-2H8.7l-2.2 2a2 2 0 0 1-3.3-1l-1-3A4 4 0 0 1 6 9Z" /><path d="M7 12v4M5 14h4M16 13h.01M18 15h.01" /></>,
    disc: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="2" /></>,
    camera: <><path d="M4 7h3l2-3h6l2 3h3a2 2 0 0 1 2 2v10H2V9a2 2 0 0 1 2-2Z" /><circle cx="12" cy="13" r="4" /></>,
    watch: <><rect x="6" y="6" width="12" height="12" rx="3" /><path d="m9 2 1 4m5-4-1 4m-4 12-1 4m5-4 1 4" /></>,
    headphones: <><path d="M3 13v-2a9 9 0 0 1 18 0v2" /><rect x="3" y="12" width="5" height="8" rx="2" /><rect x="16" y="12" width="5" height="8" rx="2" /></>,
    earbuds: <><path d="M7 4a3 3 0 0 1 3 3v4a2 2 0 0 1-4 0V7a1 1 0 0 0-2 0v3" /><path d="M17 4a3 3 0 0 0-3 3v4a2 2 0 0 0 4 0V7a1 1 0 0 1 2 0v3" /><path d="M5 17a7 4 0 0 0 14 0v-1H5v1Z" /></>,
    speaker: <><rect x="5" y="3" width="14" height="18" rx="3" /><circle cx="12" cy="10" r="3" /><circle cx="12" cy="17" r="1" /></>,
    battery: <><rect x="3" y="7" width="17" height="10" rx="2" /><path d="M22 10v4M13 8l-3 4h3l-2 4" /></>,
    plug: <><path d="M8 3v6m8-6v6M6 9h12v2a6 6 0 0 1-12 0V9Zm6 8v4" /></>,
    package: <><path d="m12 2 9 5-9 5-9-5 9-5Z" /><path d="M3 7v10l9 5 9-5V7m-9 5v10" /></>,
  }

  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="h-12 w-12">{paths[name] || paths.package}</svg>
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
