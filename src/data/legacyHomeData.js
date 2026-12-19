import { getMockImage } from "../utils/storefront/mockImages.js"

export const navLinks = [
  { label: 'Shop all', href: '#top', active: true },
  { label: 'Phones', href: '#shortlist' },
  { label: 'Laptops', href: '#shortlist' },
  { label: 'Games', href: '#categories' },
  { label: 'Audio', href: '#shortlist' },
  { label: 'Orders', href: '#footer' },
]

export const everydayProducts = [
  { id: 'watch-10', brand: 'APPLE', name: 'Watch Series 10 46mm', price: 690000, category: 'wearables', imageUrl: getMockImage('assets/Watches/Watch Series 10 46mm.jpeg') },
  { id: 'xm5', brand: 'SONY', name: 'WH-1000XM5 Headphones', price: 529000, category: 'audio', imageUrl: getMockImage('assets/Audio/headSet/WH-1000XM5 Headphones.jpeg') },
  { id: 'charge-5', brand: 'JBL', name: 'Charge 5 Speaker', price: 279000, category: 'audio', imageUrl: getMockImage('assets/Audio/Speaker/Charge 5 Speaker.jpeg') },
  { id: 'airpods-pro', brand: 'APPLE', name: 'AirPods Pro (2nd Gen)', price: 359000, category: 'audio', imageUrl: getMockImage('assets/Audio/earPods/AirPods Pro (2nd Gen).jpeg') },
]

export const categories = [
  { title: 'Phones', subtitle: 'Big ideas. Pocket-size.', imageUrl: getMockImage('assets/Phones/iphones/iPhone 16 Pro Max 256GB.jpeg'), index: '01' },
  { title: 'Gaming consoles', subtitle: 'Power up your downtime.', imageUrl: getMockImage('assets/games/PlayStation 5 Slim Disc Edition.jpeg'), index: '02' },
  { title: 'Audio', subtitle: 'Find your frequency.', imageUrl: getMockImage('assets/Audio/headSet/WH-1000XM5 Headphones.jpeg'), index: '03' },
  { title: 'Laptops', subtitle: 'Make room for big ideas.', imageUrl: getMockImage('assets/laptops/macBook/MacBook Air 13-inch M4 16GB.jpeg'), index: '04' },
  { title: 'Wearables', subtitle: 'A little more in sync.', imageUrl: getMockImage('assets/Watches/Watch Series 10 46mm.jpeg'), index: '05' },
]

export const featuredProducts = [
  { id: 'iphone-16-pro', badge: 'SHORTLIST', meta: 'APPLE • IPHONES', name: 'iPhone 16 Pro Max 256GB', price: 1899000, imageUrl: getMockImage('assets/Phones/iphones/iPhone 16 Pro Max 256GB.jpeg') },
  { id: 'ps5-slim', badge: 'POPULAR', meta: 'SONY • GAMING CONSOLES', name: 'PlayStation 5 Slim Disc Edition', price: 989000, imageUrl: getMockImage('assets/games/PlayStation 5 Slim Disc Edition.jpeg') },
  { id: 'macbook-m4', badge: 'NEW IN', meta: 'APPLE • LAPTOPS', name: 'MacBook Air 13-inch M4 16GB', price: 2199000, imageUrl: getMockImage('assets/laptops/macBook/MacBook Air 13-inch M4 16GB.jpeg') },
  { id: 'xm5-featured', badge: 'SHORTLIST', meta: 'SONY • AUDIO', name: 'WH-1000XM5 Wireless Headphones', price: 529000, imageUrl: getMockImage('assets/Audio/headSet/WH-1000XM5 Headphones.jpeg') },
]

export const footerColumns = [
  { title: 'Explore', links: ['Shop all', 'Phones', 'Games', 'Gaming consoles'] },
  { title: 'Here to help', links: ['Your orders', 'Shopping cart', 'Get in touch'] },
  { title: 'Good to know', links: ['Secure checkout', 'Nationwide delivery', 'Genuine products'] },
]
