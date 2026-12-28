import { useEffect, useState } from "react"
import { Navigate, Route, Routes, useNavigate, useParams } from "react-router-dom"
import { logout, setSessionInvalidationHandler, validateSession } from "../../utils/admin/api.js"
import AdminLogin from "./AdminLogin.jsx"
import AdminLayout from "../../components/admin/AdminLayout.jsx"
import Overview from "./Overview.jsx"
import Products from "./Products.jsx"
import ProductForm from "./ProductForm.jsx"
import Orders from "./Orders.jsx"
import Settings from "./Settings.jsx"

function EditProductForm() {
  const { productId } = useParams()
  const navigate = useNavigate()
  return <ProductForm key={productId} productId={productId} onDone={() => navigate("/admin/products")} />
}

export default function AdminApp() {
  const [authed, setAuthed] = useState(false)
  const [checkingSession, setCheckingSession] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const prevTitle = document.title
    const meta = document.createElement("meta")
    meta.name = "robots"
    meta.content = "noindex, nofollow"
    document.head.appendChild(meta)
    document.title = "Admin | Skylark's Place"
    return () => {
      document.title = prevTitle
      document.head.removeChild(meta)
    }
  }, [])

  useEffect(() => {
    let active = true
    setSessionInvalidationHandler(() => {
      setAuthed(false)
      setCheckingSession(false)
      navigate("/admin/login", { replace: true })
    })
    validateSession()
      .then((valid) => {
        if (!active) return
        setAuthed(valid)
        setCheckingSession(false)
        if (!valid) navigate("/admin/login", { replace: true })
      })
      .catch(() => {
        if (!active) return
        setAuthed(false)
        setCheckingSession(false)
        navigate("/admin/login", { replace: true })
      })
    return () => {
      active = false
      setSessionInvalidationHandler(null)
    }
  }, [navigate])

  const handleLogout = () => {
    logout()
    setAuthed(false)
    navigate("/admin/login", { replace: true })
  }

  return (
    <div className={`fixed inset-0 z-[9999] overflow-auto ${authed ? "bg-[#F4F6F9] text-[#0B1526]" : "bg-[#060B17] text-white"}`}>
      {checkingSession ? (
        <p className="p-6 text-center text-sm text-slate-400">Verifying admin session…</p>
      ) : authed ? (
        <Routes>
          <Route element={<AdminLayout onLogout={handleLogout} />}>
            <Route index element={<ProductForm />} />
            <Route
              path="overview"
              element={<Overview onAdd={() => navigate("/admin")} onEdit={(id) => navigate(`/admin/products/${encodeURIComponent(id)}/edit`)} onGoProducts={() => navigate("/admin/products")} />}
            />
            <Route
              path="products"
              element={<Products onAdd={() => navigate("/admin")} onEdit={(id) => navigate(`/admin/products/${encodeURIComponent(id)}/edit`)} />}
            />
            <Route path="products/new" element={<ProductForm />} />
            <Route path="products/:productId/edit" element={<EditProductForm />} />
            <Route path="orders" element={<Orders />} />
            <Route path="settings" element={<Settings />} />
            <Route path="login" element={<Navigate to="/admin" replace />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Route>
        </Routes>
      ) : (
        <Routes>
          <Route path="login" element={<AdminLogin onSuccess={() => {
            setAuthed(true)
            navigate("/admin", { replace: true })
          }} />} />
          <Route path="*" element={<Navigate to="/admin/login" replace />} />
        </Routes>
      )}
    </div>
  )
}
