import { useCallback, useMemo, useState } from "react"
import PropTypes from "prop-types"
import { CartContext } from "./cartContext.js"

export function CartProvider({ children }) {
  const [items, setItems] = useState([])
  const [toast, setToast] = useState("")
  const [toastVisible, setToastVisible] = useState(false)
  const [toastVersion, setToastVersion] = useState(0)

  const addItem = useCallback((product, quantity = 1) => {
    const productId = product?.productId ?? product?.id ?? product?._id
    const productSlug = String(product?.slug || "").trim()
    if ((productId == null || String(productId).trim() === "") && !productSlug) {
      setToast("This product is missing an ID and could not be added.")
      return
    }

    const selectedVariant = product.selectedVariant
      || (Array.isArray(product.variants) ? product.variants[0] : null)
    const variantId = selectedVariant?.variantId ?? selectedVariant?.id ?? selectedVariant?.sku ?? "default"
    const productKey = productId != null && String(productId).trim() !== ""
      ? `product-${productId}`
      : `slug-${productSlug}`
    const cartKey = selectedVariant ? `${productKey}-variant-${variantId}` : productKey
    const primaryImage = product.imageGallery?.find((image) => image.isPrimary)?.imageUrl
      || product.imageGallery?.[0]?.imageUrl
      || product.images?.find?.((image) => image?.isPrimary || image?.is_primary)?.url
    const cartProduct = {
      ...product,
      id: productId ?? product.id ?? product._id,
      slug: cartKey,
      imageUrl: product.imageUrl || product.image || primaryImage || "",
      price: selectedVariant?.price ?? product.price,
      selectedVariant,
    }
    const count = Math.max(1, Number(quantity) || 1)
    setItems((current) => {
      const existing = current.find((item) => item.slug === cartKey)
      return existing
        ? current.map((item) => item.slug === cartKey
          ? { ...item, quantity: item.quantity + count }
          : item)
        : [...current, { slug: cartKey, quantity: count, product: cartProduct }]
    })
    setToast(`${product.name || "Product"} added to bag`)
  }, [])

  const removeItem = useCallback((slug) => {
    setItems((current) => current.filter((item) => item.slug !== slug))
  }, [])

  const updateQty = useCallback((slug, quantity) => {
    const count = Math.floor(Number(quantity))
    if (!Number.isFinite(count)) return
    if (count < 1) {
      setItems((current) => current.filter((item) => item.slug !== slug))
      return
    }
    setItems((current) => current.map((item) => item.slug === slug ? { ...item, quantity: count } : item))
  }, [])

  const clearCart = useCallback(() => setItems([]), [])

  const value = useMemo(() => {
    const detailedItems = items.filter((item) => item.product)
    const subtotal = detailedItems.reduce((sum, item) => (
      item.product.price == null ? sum : sum + item.product.price * item.quantity
    ), 0)
    return {
      items: detailedItems,
      addItem,
      removeItem,
      updateQty,
      clearCart,
      itemCount: detailedItems.reduce((sum, item) => sum + item.quantity, 0),
      subtotal,
      hasUnpricedItems: detailedItems.some((item) => item.product.price == null),
      toast,
      toastVisible,
      dismissToast: () => setToast(""),
    }
  }, [items, addItem, removeItem, updateQty, clearCart, toast, toastVisible])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

CartProvider.propTypes = { children: PropTypes.node.isRequired }
