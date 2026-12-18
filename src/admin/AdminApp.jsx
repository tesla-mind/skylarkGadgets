import { useEffect, useState } from "react";
import { isLoggedIn, logout } from "./api";
import AdminLogin from "./AdminLogin";
import AdminLayout from "./AdminLayout";
import ViewPlaceholder from "./ViewPlaceholder";

export default function AdminApp() {
  const [authed, setAuthed] = useState(isLoggedIn());
  const [view, setView] = useState("overview");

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

  const handleLogout = () => {
    logout();
    setAuthed(false);
    setView("overview");
  };

  return (
    <div className="fixed inset-0 z-[9999] overflow-auto bg-[#060B17] text-white">
      {authed ? (
        <AdminLayout view={view} onNavigate={setView} onLogout={handleLogout}>
          <ViewPlaceholder view={view} />
        </AdminLayout>
      ) : (
        <AdminLogin onSuccess={() => setAuthed(true)} />
      )}
    </div>
  );
}
