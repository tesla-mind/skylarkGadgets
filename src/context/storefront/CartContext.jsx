import { useCallback, useMemo, useState } from "react"
import PropTypes from "prop-types"
import { CartContext } from "./cartContext.js"

export function CartProvider({ children }) {
  const [items, setItems] = useState([])
  const [toast, setToast] = useState("")

  const addItem = useCallback((product, quantity = 1) => {
    if (!product?.slug) return
    const count = Math.max(1, Number(quantity) || 1)
    setItems((current) => {
      const existing = current.find((item) => item.slug === product.slug)
      return existing
        ? current.map((item) => item.slug === product.slug
          ? { ...item, quantity: item.quantity + count }
          : item)
        : [...current, { slug: product.slug, quantity: count, product }]
    })
    setToast(`${product.name} added to bag`)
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
      dismissToast: () => setToast(""),
    }
  }, [items, addItem, removeItem, updateQty, clearCart, toast])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

CartProvider.propTypes = { children: PropTypes.node.isRequired }
