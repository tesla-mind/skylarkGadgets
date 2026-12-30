import { FREE_DELIVERY_THRESHOLD, formatNaira, WHATSAPP_NUMBER } from "../../data/catalog.js"

function getVariantLabel(variant) {
  if (!variant) return ""
  return variant.name || variant.title || variant.sku || variant.variantId || variant.id || ""
}

function getProductUrl(product) {
  const productId = product.productId ?? product.id ?? product._id
  if (productId == null || String(productId).trim() === "") return product.productUrl || ""
  const path = `/product/${encodeURIComponent(productId)}`
  return typeof window === "undefined" ? path : `${window.location.origin}${path}`
}

function getProductImageUrl(product) {
  const gallery = Array.isArray(product.imageGallery) ? product.imageGallery : []
  const images = Array.isArray(product.images) ? product.images : []
  const primaryImage = gallery.find((image) => image.isPrimary)?.imageUrl
    || images.find((image) => image?.isPrimary || image?.is_primary)?.url
  return product.imageUrl || product.image || primaryImage || gallery[0]?.imageUrl
    || (typeof images[0] === "string" ? images[0] : images[0]?.url)
    || ""
}

function buildMessage(lines, subtotal, customer = {}) {
  const hasUnpricedItems = lines.some((line) => line.price == null)
  const messageLines = [
    "Hello SkyLarksPlace, I'd like to place an order:",
    ...lines.flatMap((line, index) => [
      `${index + 1}. ${line.name} × ${line.quantity} — ${line.price == null ? "Ask price on WhatsApp" : formatNaira(line.price * line.quantity)}`,
      ...(line.price == null ? [] : [`  Unit price: ${formatNaira(line.price)}`]),
      ...(line.condition ? [`  Condition: ${line.condition}`] : []),
      ...(line.variant ? [`  Variant: ${line.variant}`] : []),
      ...(line.productUrl ? [`  Product: ${line.productUrl}`] : []),
      ...(line.imageUrl ? [`  Image: ${line.imageUrl}`] : []),
    ]),
    hasUnpricedItems
      ? subtotal > 0 ? `Subtotal for priced items: ${formatNaira(subtotal)}` : "Subtotal: To be confirmed"
      : `Subtotal: ${formatNaira(subtotal)}`,
  ]

  if (!hasUnpricedItems && subtotal >= FREE_DELIVERY_THRESHOLD) {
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
  const lines = (items || []).map((item) => {
    const product = item.product || item
    const variant = product.selectedVariant || item.selectedVariant
    return {
      name: product.name || item.name || "Product",
      price: variant?.price ?? product.price ?? item.price,
      quantity: Number(item.quantity || item.qty || 1),
      condition: product.condition,
      variant: getVariantLabel(variant),
      productUrl: getProductUrl(product),
      imageUrl: getProductImageUrl(product),
    }
  })
  const subtotal = lines.reduce((sum, line) => (
    line.price == null ? sum : sum + Number(line.price) * line.quantity
  ), 0)
  const phone = String(WHATSAPP_NUMBER).replace(/\D/g, "")
  return `https://wa.me/${phone}?text=${encodeURIComponent(buildMessage(lines, subtotal, customer))}`
}

export function buildSingleProductOrderUrl(product, quantity = 1) {
  const count = Math.max(1, Number(quantity) || 1)
  const category = product.categoryTitle || product.category || "Category pending confirmation"
  const variant = product.selectedVariant
  const price = variant?.price ?? product.price
  const total = price == null ? null : price * count
  const variantLabel = getVariantLabel(variant)
  const productUrl = getProductUrl(product)
  const imageUrl = getProductImageUrl(product)
  const message = [
    "Hello SkyLarksPlace, I'd like to order:",
    `Product: ${product.name || "Product"}`,
    `Category: ${category}`,
    ...(product.condition ? [`Condition: ${product.condition}`] : []),
    ...(variantLabel ? [`Variant: ${variantLabel}`] : []),
    `Quantity: ${count}`,
    `Unit price: ${formatNaira(price)}`,
    `Total: ${formatNaira(total)}`,
    ...(productUrl ? [`Product link: ${productUrl}`] : []),
    ...(imageUrl ? [`Image: ${imageUrl}`] : []),
  ].join("\n")

  const phone = String(WHATSAPP_NUMBER).replace(/\D/g, "")
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
}

export function buildWhatsAppInquiryUrl(message) {
  const phone = String(WHATSAPP_NUMBER).replace(/\D/g, "")
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
}
