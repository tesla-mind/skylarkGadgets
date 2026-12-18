const NAV = [
  ["overview", "Overview"],
  ["products", "Products"],
  ["orders", "Orders"],
];

export default function AdminLayout({ view, onNavigate, onLogout, children }) {
  return (
    <div className="min-h-full md:grid md:grid-cols-[240px_1fr]">
      <aside className="flex flex-row flex-wrap items-center justify-between gap-4 border-b border-[#1E2A45] bg-[#0B1222] p-4 md:min-h-screen md:flex-col md:items-stretch md:justify-start md:gap-6 md:border-b-0 md:border-r md:p-5">
        <div>
          <div className="text-xl font-extrabold">Skylark's Place</div>
          <div className="mt-0.5 text-sm font-medium text-[#9AA6C4] md:text-xs">Gadgets Admin</div>
        </div>
        <nav aria-label="Admin" className="flex flex-wrap gap-1 md:flex-col">
          {NAV.map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => onNavigate(key)}
              aria-current={view === key ? "page" : undefined}
              className={
                "min-h-[44px] rounded-xl px-3.5 text-left text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DDF94A] " +
                (view === key
                  ? "bg-[#DDF94A] font-bold text-[#0E0F0F]"
                  : "text-[#C4CCE2] hover:bg-[#111A2E]")
              }
            >
              {label}
            </button>
          ))}
        </nav>
        <div className="flex flex-wrap gap-1 md:mt-auto md:flex-col">
          <a
            href="/"
            className="flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-semibold text-[#C4CCE2] hover:bg-[#111A2E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DDF94A]"
          >
            View store
          </a>
          <button
            type="button"
            onClick={onLogout}
            className="min-h-[44px] rounded-xl px-3.5 text-left text-sm font-semibold text-[#C4CCE2] hover:bg-[#111A2E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DDF94A]"
          >
            Log out
          </button>
        </div>
      </aside>
      <main className="min-w-0 p-4 sm:p-6 md:p-10">{children}</main>
    </div>
  );
}
