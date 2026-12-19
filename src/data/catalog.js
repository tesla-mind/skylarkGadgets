import { productsMock } from "./mocks/products.mock.js"
import { getMockImage, mockImageFilenames } from "../utils/storefront/mockImages.js"
import { categorizeByName, normalizeCategory } from "../utils/storefront/categories.js"

export { categorizeByName, normalizeCategory }

// Replace this placeholder with the store's WhatsApp number in international format.
export const WHATSAPP_NUMBER = "2348000000000"
export const FREE_DELIVERY_THRESHOLD = 250000
export const STORE_LOCATION = "Lagos, Nigeria"

export const CATEGORIES = [
  { slug: "phones", title: "Phones", tagline: "Big ideas. Pocket-size.", icon: "phone" },
  { slug: "laptops", title: "Laptops", tagline: "Make room for big ideas.", icon: "laptop" },
  { slug: "gaming-consoles", title: "Gaming consoles", tagline: "Power up your downtime.", icon: "console" },
  { slug: "games", title: "Games", tagline: "Match day starts here.", icon: "game" },
  { slug: "audio", title: "Audio", tagline: "Find your frequency.", icon: "audio" },
  { slug: "cameras", title: "Cameras", tagline: "Keep the good bits.", icon: "camera" },
  { slug: "accessories", title: "Accessories", tagline: "The little things that help.", icon: "plug" },
  { slug: "wearables", title: "Wearables", tagline: "A little more in sync.", icon: "watch" },
]

export const categories = CATEGORIES

const productRecords = [
  {
    id: "watch-10",
    slug: "apple-watch-series-10-46mm",
    brand: "APPLE",
    category: "wearables",
    name: "Watch Series 10 46mm",
    price: 690000,
    thumb: "watch",
    bg: "#FFFFFF",
    tags: ["everyday-edit"],
    specs: ["46mm display", "Advanced health insights", "Water resistant"],
  },
  {
    id: "xm5",
    slug: "sony-wh-1000xm5-headphones",
    brand: "SONY",
    category: "audio",
    name: "WH-1000XM5 Headphones",
    price: 529000,
    badge: "SHORTLIST",
    thumb: "headphones",
    bg: "#F5C518",
    tags: ["everyday-edit", "shortlist"],
    specs: ["Active noise cancelling", "30-hour battery", "Bluetooth wireless"],
  },
  {
    id: "charge-5",
    slug: "jbl-charge-5-speaker",
    brand: "JBL",
    category: "audio",
    name: "Charge 5 Speaker",
    price: 279000,
    thumb: "speaker",
    bg: "#F5C518",
    tags: ["everyday-edit"],
    specs: ["Portable Bluetooth speaker", "Waterproof design", "Powerbank function"],
  },
  {
    id: "airpods-pro",
    slug: "airpods-pro-2nd-gen",
    brand: "APPLE",
    category: "audio",
    filterTags: ["accessories"],
    name: "AirPods Pro (2nd Gen)",
    price: 359000,
    thumb: "airpods",
    bg: "#FFFFFF",
    tags: ["everyday-edit"],
    specs: ["Active noise cancellation", "Personalised spatial audio", "USB-C charging case"],
  },
  {
    id: "iphone-16-pro",
    slug: "iphone-16-pro-max-256gb",
    brand: "APPLE",
    category: "phones",
    name: "iPhone 16 Pro Max 256GB",
    price: 1899000,
    badge: "SHORTLIST",
    thumb: "iphone",
    bg: "#0B1526",
    tags: ["shortlist"],
    specs: ["256GB storage", "Pro camera system", "All-day battery life"],
  },
  {
    id: "ps5-slim",
    slug: "playstation-5-slim-disc-edition",
    brand: "SONY",
    category: "gaming-consoles",
    name: "PlayStation 5 Slim Disc Edition",
    price: 989000,
    badge: "POPULAR",
    thumb: "ps5",
    bg: "#E5EBF3",
    tags: ["shortlist"],
    specs: ["Disc edition console", "Ultra-high-speed SSD", "DualSense controller"],
  },
  {
    id: "macbook-m4",
    slug: "macbook-air-13-inch-m4-16gb",
    brand: "APPLE",
    category: "laptops",
    name: "MacBook Air 13-inch M4 16GB",
    price: 2199000,
    badge: "NEW IN",
    thumb: "macbook",
    bg: "#E5EBF3",
    tags: ["shortlist"],
    specs: ["Apple M4 chip", "16GB unified memory", "13-inch Liquid Retina display"],
  },
]

function getLegacyBrand(name) {
  if (/^(iphone|apple watch|airpods|macbook)/i.test(name)) return "APPLE"
  if (/^samsung/i.test(name)) return "SAMSUNG"
  if (/^google pixel/i.test(name)) return "GOOGLE"
  return "UNBRANDED"
}

function getLegacyArtwork(id) {
  if (id.startsWith("iphone-")) return "phone"
  if (id.startsWith("samsung-") || id.startsWith("google-")) return "phone"
  if (id.includes("speaker")) return "speaker"
  if (id.includes("headset")) return "headphones"
  if (id.includes("watch")) return "watch"
  if (id.includes("airpods")) return "airpods"
  if (id.includes("macbook")) return "laptop"
  if (id.includes("charger")) return "charger"
  if (id.includes("power-bank")) return "power-bank"
  return "router"
}

const legacyProducts = productsMock.map((product) => ({
  id: `legacy-${product.id}`,
  slug: product.id,
  name: product.name,
  brand: getLegacyBrand(product.name),
  category: categorizeByName(product.name),
  price: product.price,
  badge: product.tag,
  thumb: getLegacyArtwork(product.id),
  bg: product.categoryId === "lap" ? "#E5EBF3" : product.categoryId === "spk" || product.categoryId === "head" ? "#F5C518" : "#FFFFFF",
  tags: [],
  filterTags: [],
  specs: product.specs.map((spec) => spec.label),
  options: product.specs,
  imageFile: null,
  imageUrl: null,
}))

const namedImageProducts = [
  {
    id: "mock-dell-latitude-3190",
    slug: "dell-latitude-3190-2-in-1",
    name: "Dell Latitude 3190 2-in-1",
    brand: "DELL",
    category: categorizeByName("Dell Latitude 3190 2-in-1"),
    price: null,
    thumb: "laptop",
    bg: "#E5EBF3",
    tags: [],
    filterTags: [],
    specs: [],
    galleryPaths: [
      "assets/laptops/dell/Foreign Used Dell Latitude 3190 2-in-1 — Intel Pentium1.jpeg",
      "assets/laptops/dell/Foreign Used Dell Latitude 3190 2-in-1 — Intel Pentium2.jpeg",
      "assets/laptops/dell/Foreign Used Dell Latitude 3190 2-in-1 — Intel Pentium3.jpeg",
      "assets/laptops/dell/Foreign Used Dell Latitude 3190 2-in-1 — Intel Pentium4.jpeg",
    ],
  },
  {
    id: "mock-hp-elitebook-645-g9",
    slug: "hp-elitebook-645-g9",
    name: "HP EliteBook 645 G9",
    brand: "HP",
    category: categorizeByName("HP EliteBook 645 G9"),
    price: null,
    thumb: "laptop",
    bg: "#E5EBF3",
    tags: [],
    filterTags: [],
    specs: [],
    galleryPaths: [
      "assets/laptops/hp/HP EliteBook 645 G9 (12th Gen AMD Ryzen PRO Beasts) 1.jpeg",
      "assets/laptops/hp/HP EliteBook 645 G9 (12th Gen AMD Ryzen PRO Beasts) 2.jpeg",
      "assets/laptops/hp/HP EliteBook 645 G9 (12th Gen AMD Ryzen PRO Beasts) 3.jpeg",
      "assets/laptops/hp/HP EliteBook 645 G9 (12th Gen AMD Ryzen PRO Beasts) 4.jpeg",
    ],
  },
  {
    id: "mock-hp-elitebook-835-g8",
    slug: "hp-elitebook-835-g8",
    name: "HP EliteBook 835 G8",
    brand: "HP",
    category: categorizeByName("HP EliteBook 835 G8"),
    price: null,
    thumb: "laptop",
    bg: "#E5EBF3",
    tags: [],
    filterTags: [],
    specs: [],
    galleryPaths: [
      "assets/laptops/hp/HP EliteBook 835 G8 🏷️1.jpeg",
      "assets/laptops/hp/HP EliteBook 835 G8 🏷️2.jpeg",
      "assets/laptops/hp/HP EliteBook 835 G8 🏷️3.jpeg",
      "assets/laptops/hp/HP EliteBook 835 G8 🏷️4.jpeg",
    ],
  },
  {
    id: "mock-lenovo-thinkpad-t480",
    slug: "lenovo-thinkpad-t480",
    name: "Lenovo ThinkPad T480",
    brand: "LENOVO",
    category: categorizeByName("Lenovo ThinkPad T480"),
    price: null,
    thumb: "laptop",
    bg: "#E5EBF3",
    tags: [],
    filterTags: [],
    specs: [],
    galleryPaths: [
      "assets/laptops/thinkPad/Foreign Used Lenovo ThinkPad T480_1.jpeg",
      "assets/laptops/thinkPad/Foreign Used Lenovo ThinkPad T480_2.jpeg",
      "assets/laptops/thinkPad/Foreign Used Lenovo ThinkPad T480_3.jpeg",
      "assets/laptops/thinkPad/Foreign Used Lenovo ThinkPad T480_4.jpeg",
    ],
  },
  {
    id: "mock-iphone-18-pro-256gb",
    slug: "iphone-18-pro-256gb",
    name: "iPhone 18 Pro 256GB",
    brand: "APPLE",
    category: categorizeByName("iPhone 18 Pro 256GB"),
    price: null,
    thumb: "phone",
    bg: "#FFFFFF",
    tags: [],
    filterTags: [],
    specs: [],
    galleryPaths: [
      "assets/Phones/iphones/iPhone 18 Pro 256GB .jpg.jpeg",
      "assets/Phones/iphones/iPhone 18 Pro 256GB .jpg (2).jpeg",
      "assets/Phones/iphones/iPhone 18 Pro 256GB .jpg (3).jpeg",
      "assets/Phones/iphones/iPhone 18 Pro 256GB .jpg (4).jpeg",
      "assets/Phones/iphones/iPhone 18 Pro 256GB .jpg (5).jpeg",
    ],
  },
  {
    id: "mock-samsung-galaxy-s21-128gb",
    slug: "samsung-galaxy-s21-128gb",
    name: "Samsung Galaxy S21 128GB",
    brand: "SAMSUNG",
    category: categorizeByName("Samsung Galaxy S21 128GB"),
    price: null,
    thumb: "phone",
    bg: "#FFFFFF",
    tags: [],
    filterTags: [],
    specs: [],
    galleryPaths: [
      "assets/Phones/samsungs/S21128GB .jpg.jpeg",
      "assets/Phones/samsungs/S21128GB .jpg (2).jpeg",
    ],
  },
]

const allProductRecords = [...productRecords, ...legacyProducts, ...namedImageProducts]

export const PRODUCTS = allProductRecords.map((product) => {
  const { galleryPaths = [], ...record } = product
  const imageGallery = galleryPaths.map((path) => ({
    path,
    imageFile: path.split("/").pop(),
    imageUrl: getMockImage(path),
  }))
  const primaryImage = imageGallery[0]
  const imageFile = record.imageFile || primaryImage?.imageFile || null
  const imageUrl = record.imageUrl || (imageFile ? getMockImage(imageFile) : null)
  return {
    ...record,
    category: categorizeByName(record.name),
    imageFile,
    imageUrl,
    imageGallery,
  }
})

export const products = PRODUCTS

export function formatNaira(amount) {
  if (amount === null || amount === undefined || !Number.isFinite(Number(amount))) {
    return "Ask price on WhatsApp"
  }
  return `₦${Number(amount).toLocaleString("en-NG")}`
}

export function getCategory(value) {
  const slug = normalizeCategory(value)
  return CATEGORIES.find((category) => category.slug === slug)
}

export function getProduct(slug) {
  return PRODUCTS.find((product) => product.slug === slug)
}

export function getCategoryProductCount(value) {
  const slug = normalizeCategory(value)
  return PRODUCTS.filter((product) => normalizeCategory(product.category) === slug).length
}

export function getProductSearchText(product) {
  const specs = (product.specs || []).map((spec) => typeof spec === "string" ? spec : spec.label || "").join(" ")
  return `${product.name} ${product.brand} ${getCategory(product.category)?.title || ""} ${specs}`.toLowerCase()
}

if (import.meta.env.DEV) {
  const assignedImages = new Map()
  const imageProducts = PRODUCTS.filter((product) => product.imageUrl)
  const fallbackProducts = PRODUCTS.filter((product) => !product.imageUrl)
  const duplicateImages = []
  const unmatchedCategories = []

  for (const product of PRODUCTS) {
    if (!CATEGORIES.some((category) => category.slug === normalizeCategory(product.category))) {
      unmatchedCategories.push(product.name)
    }

    for (const imageUrl of [product.imageUrl, ...(product.imageGallery || []).map((image) => image.imageUrl)].filter(Boolean)) {
      const previousProduct = assignedImages.get(imageUrl)
      if (previousProduct && previousProduct !== product.id) {
        duplicateImages.push(`${previousProduct} and ${product.id}`)
      } else {
        assignedImages.set(imageUrl, product.id)
      }
    }
  }

  const knownMockFiles = new Set(mockImageFilenames.map((filename) => filename.toLowerCase()))
  const missingFiles = PRODUCTS.flatMap((product) => [
    product.imageFile,
    ...(product.imageGallery || []).map((image) => image.imageFile),
  ])
    .filter((filename) => filename && !knownMockFiles.has(filename.toLowerCase()))
  if (missingFiles.length) {
    console.warn(`[SkyLarksPlace] Product image file(s) not found: ${missingFiles.join(", ")}`)
  }
  if (duplicateImages.length) {
    console.warn(`[SkyLarksPlace] Duplicate images: ${JSON.stringify(duplicateImages)}`)
  }
  console.info(`[SkyLarksPlace] Products: ${PRODUCTS.length} | Real images: ${imageProducts.length} | Icon fallbacks: ${fallbackProducts.length} | Duplicate images: ${JSON.stringify(duplicateImages)} | Unmatched categories: ${JSON.stringify(unmatchedCategories)}`)
}
