import { useEffect, useState } from "react";
import { isLoggedIn, logout } from "./api";
import AdminLogin from "./AdminLogin";
import AdminLayout from "./AdminLayout";
import Overview from "./Overview";
import Products from "./Products";
import ProductForm from "./ProductForm";
import Orders from "./Orders";

export default function AdminApp() {
  const [authed, setAuthed] = useState(isLoggedIn());
  const [view, setView] = useState("overview");
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    const prevTitle = document.title;
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    document.title = "Admin | Skylark's Place";
    return () => {
      document.title = prevTitle;
      document.head.removeChild(meta);
    };
  }, []);

  const go = (v) => {
    setEditingId(null);
    setView(v);
  };
  const openForm = (id = null) => {
    setEditingId(id);
    setView("form");
  };
  const handleLogout = () => {
    logout();
    setAuthed(false);
    go("overview");
  };

  let content;
  if (view === "overview") {
    content = (
      <Overview
        onAdd={() => openForm()}
        onGoProducts={() => go("products")}
      />
    );
  } else if (view === "products") {
    content = <Products onAdd={() => openForm()} onEdit={(id) => openForm(id)} />;
  } else if (view === "form") {
    content = <ProductForm key={editingId || "new"} productId={editingId} onDone={() => go("products")} />;
  } else if (view === "orders") {
    content = <Orders />;
  } else {
    content = null;
  }

  return (
    <div className="fixed inset-0 z-[9999] overflow-auto bg-[#060B17] text-white">
      {authed ? (
        <AdminLayout view={view === "form" ? "products" : view} onNavigate={go} onLogout={handleLogout}>
          {content}
        </AdminLayout>
      ) : (
        <AdminLogin onSuccess={() => setAuthed(true)} />
      )}
    </div>
  );
}
