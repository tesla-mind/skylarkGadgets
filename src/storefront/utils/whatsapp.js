import { FREE_DELIVERY_THRESHOLD, formatNaira, WHATSAPP_NUMBER } from "../data/catalog.js"

function buildMessage(lines, subtotal, customer = {}) {
  const messageLines = [
    "Hello SkyLarksPlace, I'd like to place an order:",
    ...lines.map((line, index) => `${index + 1}. ${line.name} × ${line.quantity} — ${formatNaira(line.price * line.quantity)}`),
    `Subtotal: ${formatNaira(subtotal)}`,
  ]

  if (subtotal >= FREE_DELIVERY_THRESHOLD) {
    messageLines.push("Free delivery on this order.")
  }

  const details = [
    ["Name", customer.name],
    ["Phone", customer.phone],
    ["Delivery Address / City", customer.address],
    ["Order Note", customer.note],
  ].filter(([, value]) => value?.trim())

  if (details.length) {
    messageLines.push("", "Customer details:", ...details.map(([label, value]) => `${label}: ${value.trim()}`))
  }

  return messageLines.join("\n")
}

export function buildWhatsAppOrderUrl({ items, customer } = {}) {
  const lines = (items || []).map((item) => ({
    name: item.product?.name || item.name,
    price: Number(item.product?.price ?? item.price),
    quantity: Number(item.quantity || item.qty || 1),
  }))
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0)
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildMessage(lines, subtotal, customer))}`
}

export function buildSingleProductOrderUrl(product, quantity = 1) {
  const count = Math.max(1, Number(quantity) || 1)
  const category = product.categoryTitle || product.category
  const message = [
    "Hello SkyLarksPlace, I'd like to order:",
    `Product: ${product.name}`,
    `Category: ${category}`,
    `Quantity: ${count}`,
    `Unit price: ${formatNaira(product.price)}`,
    `Total: ${formatNaira(product.price * count)}`,
  ].join("\n")

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}

export function buildWhatsAppInquiryUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}
