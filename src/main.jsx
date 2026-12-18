import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import AdminApp from './admin/AdminApp.jsx'
import StorefrontRouter from './storefront/StorefrontRouter.jsx'

if (window.location.pathname.replace(/\/+$/, '') === '/home') {
  window.history.replaceState(window.history.state, '', `/${window.location.search}${window.location.hash}`)
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {window.location.pathname.startsWith('/admin') ? <AdminApp /> : <StorefrontRouter />}
  </StrictMode>,
)
