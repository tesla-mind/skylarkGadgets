import { useEffect, useState } from "react"
import {
  FiBell,
  FiBox,
  FiHelpCircle,
  FiHome,
  FiKey,
  FiMenu,
  FiPackage,
  FiPlus,
  FiSearch,
  FiTrendingUp,
  FiUsers,
  FiX,
} from "react-icons/fi"
import { Link, Outlet, useLocation } from "react-router-dom"
import ThemeSelector from "../common/ThemeSelector.jsx"

const NAV_ITEMS = [
  { to: "/admin/overview", label: "Overview", icon: <FiHome aria-hidden /> },
  { to: "/admin/products", label: "Catalog & Products", icon: <FiBox aria-hidden /> },
  { to: "/admin", label: "Post Product", icon: <FiPlus aria-hidden /> },
  { to: "/admin/change-password", label: "Change Password", icon: <FiKey aria-hidden /> },
]

const COMING_SOON = [
  { label: "WhatsApp Orders", icon: <FiPackage aria-hidden /> },
  { label: "Customers", icon: <FiUsers aria-hidden /> },
  { label: "Sales & Revenue", icon: <FiTrendingUp aria-hidden /> },
]

function isItemActive(item, pathname) {
  if (item.label === "Overview") return pathname === "/admin/overview"
  if (item.label === "Catalog & Products") {
    return pathname === "/admin/products" || pathname.includes("/edit")
  }
  if (item.label === "Post Product") {
    return pathname === "/admin" || pathname === "/admin/products/new"
  }
  return pathname === item.to
}

function navItemClass(active) {
  return `admin-nav-link flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition ${
    active
      ? "bg-[#1456F0] text-white"
      : "text-slate-600  hover:text-[#0B1526]"
  }`
}

function AdminNav({ pathname, onNavigate, mobile = false }) {
  return (
    <>
      <nav aria-label="Admin navigation" className="space-y-1">
        {NAV_ITEMS.map((item) => {
          const active = isItemActive(item, pathname)
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={navItemClass(active)}
            >
              <span className="grid h-5 w-5 shrink-0 place-items-center text-base">{item.icon}</span>
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
            </Link>
          )
        })}
      </nav>
      <div className="mt-7">
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
          Coming later
        </p>
        <div className="space-y-1">
          {COMING_SOON.map((item) => (
            <button
              key={item.label}
              type="button"
              disabled
              title="Coming once customer accounts launch"
              className="flex min-h-11 w-full cursor-not-allowed items-center gap-3 rounded-lg px-3 text-left text-sm font-medium text-slate-400"
            >
              <span className="grid h-5 w-5 shrink-0 place-items-center text-base">{item.icon}</span>
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                Soon
              </span>
            </button>
          ))}
        </div>
      </div>
      {mobile && <div className="mt-6 border-t border-slate-200" />}
    </>
  )
}

function AdminSearchForm({ searchInput, appliedSearchQuery, onChange, onSubmit, onClear, className = "" }) {
  const hasSearchText = Boolean(searchInput || appliedSearchQuery)
  return (
    <form role="search" aria-label="Search products" onSubmit={onSubmit} className={`flex min-w-0 items-center gap-2 ${className}`}>
      <div className="relative min-w-0 flex-1">
        <FiSearch aria-hidden className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={searchInput}
          onChange={onChange}
          placeholder="Search products or category..."
          aria-label="Search products or category"
          className="h-10 w-full rounded-lg border pl-9 pr-10 text-sm outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--line)", color: "var(--text)" }}
        />
        {hasSearchText && (
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded text-lg leading-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            style={{ color: "var(--muted)" }}
          >
            ×
          </button>
        )}
      </div>
      <button type="submit" className="h-10 shrink-0 rounded-lg bg-[#1456F0] px-4 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2">
        Search
      </button>
    </form>
  )
}

export default function AdminLayout({ onLogout }) {
  const { pathname } = useLocation()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [searchInput, setSearchInput] = useState("")
  const [appliedSearchQuery, setAppliedSearchQuery] = useState("")
  const currentItem = NAV_ITEMS.find((item) => isItemActive(item, pathname))
  const currentView = pathname === "/admin/products/new" || pathname === "/admin"
    ? "Post Product"
    : currentItem?.label || "Admin"
  const showSearch = currentView === "Overview" || currentView === "Catalog & Products"
  const searchQuery = showSearch ? appliedSearchQuery : ""

  function submitSearch(event) {
    event.preventDefault()
    setAppliedSearchQuery(searchInput.trim())
  }

  function clearSearch() {
    setSearchInput("")
    setAppliedSearchQuery("")
  }

  useEffect(() => {
    if (!drawerOpen) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKeyDown = (event) => {
      if (event.key === "Escape") setDrawerOpen(false)
    }
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [drawerOpen])

  return (
    <div className="admin-dashboard-shell admin-font min-h-screen" style={{ backgroundColor: "var(--admin-canvas)", color: "var(--admin-text)" }}>
      <aside
        className="admin-chrome admin-sidebar fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r px-4 py-5 xl:w-64 lg:flex"
        style={{ backgroundColor: "var(--admin-sidebar)", borderColor: "var(--admin-border)", color: "var(--admin-text)" }}
      >
        <div className="px-2">
          <Link
            to="/admin"
            aria-label="Admin dashboard"
            className="inline-flex max-w-full rounded-md bg-white px-2 py-1"
            style={{ backgroundColor: "#fff" }}
          >
            <img
              src="/SkylarkLogo2.svg"
              alt="SkyLarksPlace"
              draggable="false"
              className="h-7 w-auto max-w-[180px] object-contain"
            />
          </Link>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
            Admin Dashboard
          </p>
        </div>
        <div className="mt-8">
          <AdminNav pathname={pathname} />
        </div>
        <div className="mt-auto border-t border-slate-200 pt-4">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-slate-600 transition  hover:text-[#0B1526]"
          >
            Live Storefront <span aria-hidden>↗</span>
          </a>
          <div className="mt-3 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#E8EEFF] text-sm font-bold text-[#1456F0]">
              A
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">Admin</p>
              <p className="truncate text-xs text-slate-500">Lagos, Nigeria</p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 transition hover:bg-white hover:text-[#0B1526] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500/40"
            >
              Sign out
            </button>
          </div>
        </div>
      </aside>

      <button
        type="button"
        aria-label="Close admin navigation"
        aria-hidden={!drawerOpen}
        inert={!drawerOpen || undefined}
        tabIndex={drawerOpen ? 0 : -1}
        onClick={() => setDrawerOpen(false)}
        className={`fixed inset-0 z-40 bg-slate-950/30 backdrop-blur-sm transition-opacity lg:hidden ${
          drawerOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        aria-label="Admin navigation drawer"
        aria-hidden={!drawerOpen}
        inert={!drawerOpen || undefined}
        className={`admin-chrome admin-sidebar fixed inset-y-0 left-0 z-50 flex w-[min(84vw,320px)] flex-col border-r p-4 shadow-xl transition-transform lg:hidden ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{ backgroundColor: "var(--admin-sidebar)", borderColor: "var(--admin-border)", color: "var(--admin-text)" }}
      >
        <div className="flex items-start justify-between border-b border-slate-200 pb-4">
          <div>
            <Link
              to="/admin"
              aria-label="Admin dashboard"
              onClick={() => setDrawerOpen(false)}
              className="inline-flex max-w-full rounded-md bg-white px-2 py-1"
              style={{ backgroundColor: "#fff" }}
            >
              <img
                src="/SkylarkLogo2.svg"
                alt="SkyLarksPlace"
                draggable="false"
                className="h-7 w-auto max-w-[180px] object-contain"
              />
            </Link>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">Admin</p>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close admin navigation"
            className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 text-slate-600 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500/40"
          >
            <FiX aria-hidden />
          </button>
        </div>
        <div className="mt-5 flex-1 overflow-y-auto">
          <AdminNav pathname={pathname} onNavigate={() => setDrawerOpen(false)} mobile />
        </div>
        <div className="border-t border-slate-200 pt-3">
          <Link to="/" target="_blank" rel="noopener noreferrer" onClick={() => setDrawerOpen(false)} className="flex min-h-10 items-center px-3 text-sm font-medium text-slate-600">
            Live Storefront ↗
          </Link>
          <div className="px-3 py-3">
            <label className="mb-2 block text-xs font-semibold text-slate-500">Theme</label>
            <ThemeSelector className="w-full" />
          </div>
          <button type="button" onClick={onLogout} className="mt-1 min-h-10 w-full rounded-lg px-3 text-left text-sm font-semibold text-slate-600 hover:bg-slate-100">
            Sign out
          </button>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-60 xl:pl-64">
        <header
          className="admin-chrome sticky top-0 z-20 border-b"
          style={{ backgroundColor: "var(--admin-header)", borderColor: "var(--admin-border)", color: "var(--admin-text)" }}
        >
          <div className="flex h-16 items-center gap-2 px-3 sm:px-5 lg:px-6">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open admin navigation"
              aria-expanded={drawerOpen}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500/40 lg:hidden"
            >
              <FiMenu aria-hidden />
            </button>
            <div className="min-w-0 flex-1 lg:hidden">
              <p className="truncate text-sm font-bold tracking-[-0.02em]">SkyLarksPlace.</p>
              <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-500">Admin</p>
            </div>
            <div className="hidden min-w-0 flex-1 items-center gap-5 lg:flex">
              <p className="shrink-0 text-sm font-semibold">
                <span className="text-slate-500">Admin</span>
                <span className="mx-2 text-slate-300">/</span>
                {currentView}
              </p>
              {showSearch && (
                <AdminSearchForm
                  searchInput={searchInput}
                  appliedSearchQuery={appliedSearchQuery}
                  onChange={(event) => setSearchInput(event.target.value)}
                  onSubmit={submitSearch}
                  onClear={clearSearch}
                  className="mx-auto w-full max-w-[420px]"
                />
              )}
            </div>
            <button
              type="button"
              disabled
              aria-label="Notifications coming soon"
              className="hidden h-9 w-9 shrink-0 place-items-center rounded-lg text-slate-500 sm:grid"
            >
              <FiBell aria-hidden />
            </button>
            <button
              type="button"
              disabled
              aria-label="Help coming soon"
              className="hidden h-9 w-9 shrink-0 place-items-center rounded-lg text-slate-500 lg:grid"
            >
              <FiHelpCircle aria-hidden />
            </button>
            <ThemeSelector className="w-[88px] sm:w-28" />
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#E8EEFF]">
              <img
                src="/skylarkLogo.svg"
                alt="SkyLarksPlace"
                className="h-5 w-5 object-contain"
              />
            </span>
          </div>
          {showSearch && (
            <div className="px-3 pb-3 sm:px-5 lg:hidden">
              <AdminSearchForm
                searchInput={searchInput}
                appliedSearchQuery={appliedSearchQuery}
                onChange={(event) => setSearchInput(event.target.value)}
                onSubmit={submitSearch}
                onClear={clearSearch}
              />
            </div>
          )}
        </header>

        <main className="mx-auto min-h-[calc(100vh-4rem)] max-w-[1600px] px-4 py-5 pb-24 sm:px-6 md:py-7 lg:px-8 lg:pb-8">
          <Outlet context={{ searchQuery }} />
        </main>
      </div>

      <nav
        aria-label="Admin quick navigation"
        className="admin-chrome fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t pb-[env(safe-area-inset-bottom)] lg:hidden"
        style={{ backgroundColor: "var(--admin-header)", borderColor: "var(--admin-border)", color: "var(--admin-text)" }}
      >
        {[
          { to: "/admin/overview", label: "Overview", icon: <FiHome aria-hidden /> },
          { to: "/admin/products", label: "Catalog", icon: <FiBox aria-hidden /> },
          { to: "/admin", label: "Post", icon: <FiPlus aria-hidden /> },
        ].map((item) => {
          const active = isItemActive(
            { ...item, label: item.label === "Catalog" ? "Catalog & Products" : item.label === "Post" ? "Post Product" : item.label },
            pathname,
          )
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setDrawerOpen(false)}
              aria-current={active ? "page" : undefined}
              className={`admin-quick-link relative flex min-h-14 flex-col items-center justify-center gap-1 text-[10px] font-medium ${
                active ? "text-[#1456F0]" : "text-slate-500"
              }`}
            >
              {active && <span className="absolute inset-x-5 top-0 h-0.5 bg-[#1456F0]" aria-hidden />}
              <span className="text-base">{item.icon}</span>
              {item.label}
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
