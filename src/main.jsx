import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import AdminApp from './admin/AdminApp.jsx'
import HomePage from './pages/home/HomePage.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {window.location.pathname === "/home" ? <HomePage /> : window.location.pathname.startsWith("/admin") ? <AdminApp /> : <App />}
  </StrictMode>,
)
