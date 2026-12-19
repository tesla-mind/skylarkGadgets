import { getMockImage } from '../../utils/storefront/mockImages.js'

const imagePathsByProductId = {
  'iphone-14-pro-128': 'assets/Phones/iphones/iPhone 14 Pro 128GB.jpeg',
  'iphone-13-128': 'assets/Phones/iphones/iPhone 13 128GB.jpeg',
  'samsung-s26-ultra-256': 'assets/Phones/samsungs/Samsung Galaxy S26 Ultra 256GB.jpeg',
  'google-pixel-9-128': 'assets/Phones/google/Google Pixel 9 128GB.jpeg',
  'portable-bluetooth-speaker': 'assets/Audio/Speaker/Charge 5 Speaker.jpeg',
  'pro-headset': 'assets/Audio/headSet/WH-1000XM5 Headphones.jpeg',
  'apple-watch-series-9-45': 'assets/Watches/Apple Watch Series 9 45mm.jpeg',
  'airpods-pro-2-usbc': 'assets/Audio/earPods/AirPods Pro (2nd Gen).jpeg',
  'macbook-air-m2-13': 'assets/laptops/macBook/MacBook Air 13-inch M2.jpeg',
}

const productRecords = [
  { id: 'iphone-14-pro-128', name: 'iPhone 14 Pro 128GB', categoryId: 'uk', price: 729800, tag: 'UK Used • Grade A+', specs: [{ id: '128gb', label: '128GB', delta: 0 }, { id: '256gb', label: '256GB', delta: 85000 }, { id: '20w-charger', label: '+20W Charger', delta: 18000 }] },
  { id: 'iphone-13-128', name: 'iPhone 13 128GB', categoryId: 'uk', price: 495000, tag: 'UK Used • Clean', specs: [{ id: '128gb', label: '128GB', delta: 0 }, { id: '256gb', label: '256GB', delta: 65000 }, { id: 'magsafe-pack', label: '+MagSafe Pack', delta: 25000 }] },
  { id: 'samsung-s26-ultra-256', name: 'Samsung Galaxy S26 Ultra 256GB', categoryId: 'new', price: 1499800, tag: 'Brand New', specs: [{ id: '256gb', label: '256GB', delta: 0 }, { id: '512gb', label: '512GB', delta: 160000 }, { id: 'buds-bundle', label: '+Buds Bundle', delta: 120000 }] },
  { id: 'google-pixel-9-128', name: 'Google Pixel 9 128GB', categoryId: 'new', price: 890000, tag: 'Brand New', specs: [{ id: '128gb', label: '128GB', delta: 0 }, { id: '256gb', label: '256GB', delta: 95000 }, { id: 'case-glass', label: '+Case & Glass', delta: 15000 }] },
  { id: 'portable-bluetooth-speaker', name: 'Portable Bluetooth speaker', categoryId: 'spk', price: 58000, tag: 'Deep Bass', specs: [{ id: 'standard', label: 'Standard', delta: 0 }, { id: 'stereo-pair', label: 'Stereo Pair (2x)', delta: 52000 }, { id: 'carry-pouch', label: '+Carry Pouch', delta: 6500 }] },
  { id: '4g-lte-mifi', name: '4G LTE Mi-Fi router', categoryId: 'mifi', price: 32000, tag: 'Unlocked All SIMs', specs: [{ id: '4g-standard', label: '4G Standard', delta: 0 }, { id: '30gb-data', label: '+30GB Data', delta: 12000 }, { id: '5g-pro', label: '5G Pro Edition', delta: 48000 }] },
  { id: 'pro-headset', name: 'Pro noise-cancelling headset', categoryId: 'head', price: 74000, tag: 'ANC Studio', specs: [{ id: 'standard', label: 'Standard', delta: 0 }, { id: 'hard-case', label: '+Hard Case', delta: 9500 }, { id: 'audio-dac', label: '+Audio DAC', delta: 14000 }] },
  { id: 'apple-watch-series-9-45', name: 'Apple Watch Series 9 45mm', categoryId: 'watch', price: 385000, tag: 'GPS + Cellular', specs: [{ id: '41mm', label: '41mm', delta: -25000 }, { id: '45mm', label: '45mm', delta: 0 }, { id: 'extra-strap', label: '+Extra Strap', delta: 12000 }] },
  { id: 'airpods-pro-2-usbc', name: 'AirPods Pro (2nd gen)', categoryId: 'buds', price: 168000, tag: 'USB-C MagSafe', specs: [{ id: 'standard', label: 'Standard', delta: 0 }, { id: 'silicone-armor', label: '+Silicone Armor', delta: 5000 }, { id: 'applecare', label: '+AppleCare', delta: 22000 }] },
  { id: 'macbook-air-m2-13', name: 'MacBook Air 13-inch M2', categoryId: 'lap', price: 1180000, tag: 'Brand New', specs: [{ id: '8gb-256gb', label: '8GB / 256GB', delta: 0 }, { id: '16gb-512gb', label: '16GB / 512GB', delta: 240000 }, { id: 'usb-c-hub', label: '+USB-C Hub', delta: 28000 }] },
  { id: '65w-fast-charger-usbc', name: '65W fast charger (USB-C)', categoryId: 'chg', price: 19500, tag: 'GaN SuperFast', specs: [{ id: 'single-brick', label: 'Single Brick', delta: 0 }, { id: '100w-cable', label: '+100W Braided Cable', delta: 6500 }, { id: '2-pack', label: '2-Pack', delta: 17000 }] },
  { id: '20000mah-power-bank', name: '20,000mAh power bank', categoryId: 'pb', price: 34500, tag: '22.5W PD', specs: [{ id: '20000mah', label: '20,000mAh', delta: 0 }, { id: '30000mah', label: '30,000mAh', delta: 14500 }, { id: 'travel-pouch', label: '+Travel Pouch', delta: 4000 }] },
]

const productsWithImages = productRecords.map((product) => ({
  ...product,
  imageUrl: imagePathsByProductId[product.id]
    ? getMockImage(imagePathsByProductId[product.id])
    : null,
}))

export const productsMock = productsWithImages.filter((product) => product.imageUrl)
export const excludedProductsMock = productsWithImages.filter((product) => !product.imageUrl)
