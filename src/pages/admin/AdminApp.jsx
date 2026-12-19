import { useEffect, useState } from "react"
import { Navigate, Route, Routes, useNavigate, useParams } from "react-router-dom"
import { isLoggedIn, logout } from "../../utils/admin/api.js"
import AdminLogin from "./AdminLogin.jsx"
import AdminLayout from "../../components/admin/AdminLayout.jsx"
import Overview from "./Overview.jsx"
import Products from "./Products.jsx"
import ProductForm from "./ProductForm.jsx"
import Orders from "./Orders.jsx"

function EditProductForm() {
  const { productId } = useParams()
  const navigate = useNavigate()
  return <ProductForm productId={productId} onDone={() => navigate("/admin/products")} />
}

export default function AdminApp() {
  const [authed, setAuthed] = useState(isLoggedIn())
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

  const handleLogout = () => {
    logout()
    setAuthed(false)
    navigate("/admin/login", { replace: true })
  }

  return (
    <div className="fixed inset-0 z-[9999] overflow-auto bg-[#060B17] text-white">
      {authed ? (
        <Routes>
          <Route element={<AdminLayout onLogout={handleLogout} />}>
            <Route
              index
              element={<Overview onAdd={() => navigate("/admin/products/new")} onGoProducts={() => navigate("/admin/products")} />}
            />
            <Route
              path="products"
              element={<Products onAdd={() => navigate("/admin/products/new")} onEdit={(id) => navigate(`/admin/products/${encodeURIComponent(id)}/edit`)} />}
            />
            <Route path="products/new" element={<ProductForm onDone={() => navigate("/admin/products")} />} />
            <Route path="products/:productId/edit" element={<EditProductForm />} />
            <Route path="orders" element={<Orders />} />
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
