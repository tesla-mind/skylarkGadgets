import { formatNaira, WHATSAPP_NUMBER } from "../../data/catalog.js"

function buildMessage(lines, subtotal, customer = {}) {
  const hasUnpricedItems = lines.some((line) => line.price == null)
  const messageLines = [
    "Hello SkyLarksPlace, I'd like to place an order:",
    ...lines.map((line, index) => `${index + 1}. ${line.name} × ${line.quantity} — ${line.price == null ? "Ask price on WhatsApp" : formatNaira(line.price * line.quantity)}`),
    hasUnpricedItems
      ? subtotal > 0 ? `Subtotal for priced items: ${formatNaira(subtotal)}` : "Subtotal: To be confirmed"
      : `Subtotal: ${formatNaira(subtotal)}`,
  ]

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
    price: item.product ? item.product.price : item.price,
    quantity: Number(item.quantity || item.qty || 1),
  }))
  const subtotal = lines.reduce((sum, line) => (
    line.price == null ? sum : sum + Number(line.price) * line.quantity
  ), 0)
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildMessage(lines, subtotal, customer))}`
}

export function buildSingleProductOrderUrl(product, quantity = 1) {
  const count = Math.max(1, Number(quantity) || 1)
  const category = product.categoryTitle || product.category || "Category pending confirmation"
  const total = product.price == null ? null : product.price * count
  const message = [
    "Hello SkyLarksPlace, I'd like to order:",
    `Product: ${product.name}`,
    `Category: ${category}`,
    `Quantity: ${count}`,
    `Unit price: ${formatNaira(product.price)}`,
    `Total: ${formatNaira(total)}`,
  ].join("\n")

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}

export function buildWhatsAppInquiryUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}

export function buildProductPriceInquiryUrl(product) {
  const condition = String(product.condition || "").trim()
  const conditionText = condition ? ` Condition: ${condition}.` : ""
  return buildWhatsAppInquiryUrl(
    `Hi SkyLarksPlace, I'd like to ask for the price of ${product.name}.${conditionText}`,
  )
}
