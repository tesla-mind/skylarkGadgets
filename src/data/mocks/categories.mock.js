import { getMockImage } from '../../utils/storefront/mockImages.js'

export const categoriesMock = [
  { id: 'uk', label: 'UK used phones', imageUrl: getMockImage('assets/Phones/iphones/iPhone 13 128GB.jpeg') },
  { id: 'new', label: 'Brand new phones', imageUrl: getMockImage('assets/Phones/samsungs/Samsung Galaxy S26 Ultra 256GB.jpeg') },
  { id: 'spk', label: 'Bluetooth speakers', imageUrl: getMockImage('assets/Audio/Speaker/Charge 5 Speaker.jpeg') },
  { id: 'head', label: 'Professional headsets', imageUrl: getMockImage('assets/Audio/headSet/WH-1000XM5 Headphones.jpeg') },
  { id: 'watch', label: 'Smartwatches', imageUrl: getMockImage('assets/Watches/Apple Watch Series 9 45mm.jpeg') },
  { id: 'buds', label: 'Airpods and earbuds', imageUrl: getMockImage('assets/Audio/earPods/AirPods Pro (2nd Gen).jpeg') },
  { id: 'lap', label: 'Laptops', imageUrl: getMockImage('assets/laptops/macBook/MacBook Air 13-inch M2.jpeg') },
]
