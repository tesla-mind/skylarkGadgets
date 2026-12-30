import { useCallback, useEffect, useMemo, useState } from "react"
import PropTypes from "prop-types"
import { products } from "../../data/catalog.js"
import { CartContext } from "./cartContext.js"

const STORAGE_KEY = "skylarksplace-storefront-cart"

function readStoredItems() {
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]")
    if (!Array.isArray(stored)) return []
    return stored.filter((item) => item && products.some((product) => product.slug === item.slug) && Number.isInteger(item.quantity) && item.quantity > 0)
  } catch (error) {
    console.warn("Could not read the saved shopping bag.", error)
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readStoredItems)
  const [toast, setToast] = useState("")
  const [toastVisible, setToastVisible] = useState(false)
  const [toastVersion, setToastVersion] = useState(0)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch (error) {
      console.warn("Could not save the shopping bag.", error)
    }
  }, [items])

  useEffect(() => {
    if (!toast) return undefined
    const fadeTimeout = window.setTimeout(() => setToastVisible(false), 1800)
    const clearTimeoutId = window.setTimeout(() => setToast(""), 2100)
    return () => {
      window.clearTimeout(fadeTimeout)
      window.clearTimeout(clearTimeoutId)
    }
  }, [toast, toastVersion])

  const addItem = useCallback((product, quantity = 1) => {
    if (!product?.slug || !products.some((entry) => entry.slug === product.slug)) return
    const count = Math.max(1, Number(quantity) || 1)
    setItems((current) => {
      const existing = current.find((item) => item.slug === product.slug)
      return existing
        ? current.map((item) => item.slug === product.slug ? { ...item, quantity: item.quantity + count } : item)
        : [...current, { slug: product.slug, quantity: count }]
    })
    setToast(`${product.name} added to bag`)
    setToastVisible(true)
    setToastVersion((version) => version + 1)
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
    const detailedItems = items.map((item) => ({ ...item, product: products.find((product) => product.slug === item.slug) })).filter((item) => item.product)
    return {
      items: detailedItems,
      addItem,
      removeItem,
      updateQty,
      clearCart,
      itemCount: detailedItems.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: detailedItems.reduce((sum, item) => (
        item.product.price == null ? sum : sum + item.product.price * item.quantity
      ), 0),
      hasUnpricedItems: detailedItems.some((item) => item.product.price == null),
      toast,
      toastVisible,
      dismissToast: () => setToast(""),
    }
  }, [items, addItem, removeItem, updateQty, clearCart, toast, toastVisible])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

CartProvider.propTypes = { children: PropTypes.node.isRequired }

