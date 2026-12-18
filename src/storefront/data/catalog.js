// Replace this placeholder with the store's WhatsApp number in international format.
export const WHATSAPP_NUMBER = "2348000000000"
export const FREE_DELIVERY_THRESHOLD = 250000
export const STORE_LOCATION = "Lagos, Nigeria"

export const categories = [
  { slug: "phones", title: "Phones", tagline: "Big ideas. Pocket-size.", icon: "phone" },
  { slug: "laptops", title: "Laptops", tagline: "Make room for big ideas.", icon: "laptop" },
  { slug: "gaming-consoles", title: "Gaming consoles", tagline: "Power up your downtime.", icon: "console" },
  { slug: "games", title: "Games", tagline: "Match day starts here.", icon: "game" },
  { slug: "audio", title: "Audio", tagline: "Find your frequency.", icon: "audio" },
  { slug: "cameras", title: "Cameras", tagline: "Keep the good bits.", icon: "camera" },
  { slug: "accessories", title: "Accessories", tagline: "The little things that help.", icon: "plug" },
  { slug: "wearables", title: "Wearables", tagline: "A little more in sync.", icon: "watch" },
]

export const products = [
  {
    slug: "apple-watch-series-10-46mm", brand: "APPLE", category: "wearables",
    name: "Watch Series 10 46mm", price: 690000, thumb: "watch", bg: "#FFFFFF",
    specs: ["46mm display", "Advanced health insights", "Water resistant"],
  },
  {
    slug: "sony-wh-1000xm5-headphones", brand: "SONY", category: "audio",
    name: "WH-1000XM5 Headphones", price: 529000, badge: "SHORTLIST", thumb: "headphones", bg: "#F5C518",
    specs: ["Active noise cancelling", "30-hour battery", "Bluetooth wireless"],
  },
  {
    slug: "jbl-charge-5-speaker", brand: "JBL", category: "audio",
    name: "Charge 5 Speaker", price: 279000, thumb: "speaker", bg: "#F5C518",
    specs: ["Portable Bluetooth speaker", "Waterproof design", "Powerbank function"],
  },
  {
    slug: "airpods-pro-2nd-gen", brand: "APPLE", category: "accessories",
    name: "AirPods Pro (2nd Gen)", price: 359000, thumb: "airpods", bg: "#FFFFFF",
    specs: ["Active noise cancellation", "Personalised spatial audio", "USB-C charging case"],
  },
  {
    slug: "iphone-16-pro-max-256gb", brand: "APPLE", category: "phones",
    name: "iPhone 16 Pro Max 256GB", price: 1899000, badge: "SHORTLIST", thumb: "iphone", bg: "#0B1526",
    specs: ["256GB storage", "Pro camera system", "All-day battery life"],
  },
  {
    slug: "playstation-5-slim-disc-edition", brand: "SONY", category: "gaming-consoles",
    name: "PlayStation 5 Slim Disc Edition", price: 989000, badge: "POPULAR", thumb: "ps5", bg: "#E5EBF3",
    specs: ["Disc edition console", "Ultra-high-speed SSD", "DualSense controller"],
  },
  {
    slug: "macbook-air-13-inch-m4-16gb", brand: "APPLE", category: "laptops",
    name: "MacBook Air 13-inch M4 16GB", price: 2199000, badge: "NEW IN", thumb: "macbook", bg: "#E5EBF3",
    specs: ["Apple M4 chip", "16GB unified memory", "13-inch Liquid Retina display"],
  },
]

export function formatNaira(amount) {
  return `₦${Number(amount || 0).toLocaleString("en-NG")}`
}

export function getCategory(slug) {
  return categories.find((category) => category.slug === slug)
}

export function getProduct(slug) {
  return products.find((product) => product.slug === slug)
}
