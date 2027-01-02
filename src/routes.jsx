import { lazy, Suspense, useEffect } from "react"
import { Navigate, Route, Routes, useLocation } from "react-router-dom"
import { CartProvider } from "./context/storefront/CartContext.jsx"
import StorefrontLayout from "./components/layout/StorefrontLayout.jsx"
import CartPage from "./pages/CartPage.jsx"
import ContactPage from "./pages/ContactPage.jsx"
import GenuineProductsPage from "./pages/GenuineProductsPage.jsx"
import HomePage from "./pages/HomePage.jsx"
import NotFoundPage from "./pages/NotFoundPage.jsx"
import ProductDetailPage from "./pages/ProductDetailPage.jsx"
import SearchPage from "./pages/SearchPage.jsx"
import ShopPage from "./pages/ShopPage.jsx"

const AdminApp = lazy(() => import("./pages/admin/AdminApp.jsx"))

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0)
  }, [pathname])

  return null
}

function StorefrontShell() {
  return (
    <CartProvider>
      <StorefrontLayout />
    </CartProvider>
  )
}

function HomeRedirect() {
  const location = useLocation()
  return <Navigate to={{ pathname: "/", search: location.search, hash: location.hash }} replace />
}

export default function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/home" element={<HomeRedirect />} />
        <Route element={<StorefrontShell />}>
          <Route index element={<HomePage />} />
          <Route path="shop" element={<ShopPage />} />
          <Route path="shop/:categorySlug" element={<ShopPage />} />
          <Route path="product/:productId" element={<ProductDetailPage />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="genuine-products" element={<GenuineProductsPage />} />
        </Route>
        <Route
          path="/admin/*"
          element={(
            <Suspense fallback={<div role="status" className="grid min-h-screen place-items-center">Loading Admin dashboard…</div>}>
              <AdminApp />
            </Suspense>
          )}
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  )
}
