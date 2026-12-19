import { useEffect, useState } from "react";
import { getProducts } from "../../utils/admin/api.js";
import { formatNaira } from "../../utils/admin/constants.js";

const CARD = "rounded-3xl border border-white/5 bg-slate-900/70 shadow-[0_12px_30px_rgba(0,0,0,0.12)]";

function MetricIcon({ name }) {
  const icons = {
    products: (
      <>
        <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
        <path d="m4.5 7.7 7.5 4.4 7.5-4.4M12 12v9" />
      </>
    ),
    drafts: (
      <>
        <rect x="5" y="3" width="14" height="18" rx="2" />
        <path d="M8 8h8M8 12h8m-8 4h5" />
      </>
    ),
    warning: (
      <>
        <path d="m12 3 9 16H3L12 3Z" />
        <path d="M12 9v4m0 3h.01" />
      </>
    ),
    units: (
      <>
        <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
        <path d="m4.5 7.7 7.5 4.4 7.5-4.4" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icons[name]}
    </svg>
  );
}

function AttentionIllustration() {
  return (
    <svg aria-hidden="true" className="h-24 w-24 text-sky-300 sm:h-28 sm:w-28" viewBox="0 0 120 120" fill="none">
      <ellipse cx="60" cy="106" rx="43" ry="7" fill="currentColor" opacity=".12" />
      <path d="M31 38h58l-5 60H36l-5-60Z" fill="currentColor" opacity=".2" />
      <path d="M31 38h58l-5 60H36l-5-60Z" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      <path d="M44 42V31a16 16 0 0 1 32 0v11" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <path d="M48 61h24l-3 23H51l-3-23Z" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      <path d="M55 67h.01M65 67h.01M54 76h12" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function addedLabel(createdAt) {
  if (!createdAt) return "Added just now";

  const elapsedMinutes = Math.floor((Date.now() - new Date(createdAt).getTime()) / 60000);
  if (!Number.isFinite(elapsedMinutes) || elapsedMinutes < 1) return "Added just now";
  if (elapsedMinutes < 60) return `Added ${elapsedMinutes} min ago`;

  const elapsedHours = Math.floor(elapsedMinutes / 60);
  if (elapsedHours < 24) return `Added ${elapsedHours} hr ago`;

  return `Added ${Math.floor(elapsedHours / 24)} days ago`;
}

export default function Overview({ onAdd, onGoProducts }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        setItems(await getProducts());
      } catch (e) {
        setError(e.message || "Could not load products.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const live = items.filter((p) => p.status === "live");
  const drafts = items.filter((p) => p.status === "draft");
  const lowStock = items.filter((p) => p.quantity > 0 && p.quantity <= 3);
  const outOfStock = items.filter((p) => p.quantity <= 0);
  const units = items.reduce((sum, p) => sum + Number(p.quantity || 0), 0);
  const attention = items.filter((p) => p.quantity <= 3);
  const recent = [...items]
    .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")))
    .slice(0, 3);

  const stats = [
    { label: "Live Products", value: live.length, hint: "Published to the storefront", icon: "products", tone: "text-sky-300", iconTone: "bg-sky-500/10 text-sky-300" },
    { label: "Draft Items", value: drafts.length, hint: "Hidden from shoppers", icon: "drafts", tone: "text-slate-100", iconTone: "bg-slate-700/50 text-slate-300" },
    { label: "Low Stock", value: lowStock.length, hint: "1–3 units left", icon: "warning", tone: "text-amber-300", iconTone: "bg-amber-500/10 text-amber-300" },
    { label: "Units in Stock", value: units, hint: "Across all gadgets", icon: "units", tone: "text-violet-300", iconTone: "bg-violet-500/10 text-violet-300" },
  ];

  return (
    <div className="relative isolate min-h-full bg-[radial-gradient(ellipse_at_top_right,rgba(56,189,248,0.05),transparent_36%),linear-gradient(180deg,#0B1220,#060B17)] text-slate-100">
      <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Store <span className="text-sky-300">Overview</span>
          </h1>
          <p className="mt-2 text-sm font-medium text-slate-400 sm:text-base">
            Here’s what’s happening with your store today.
          </p>
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="min-h-12 w-full rounded-2xl bg-sky-600 px-5 text-[15px] font-bold text-white hover:bg-sky-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 sm:w-auto"
        >
          + Add Gadget
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-5 text-sm font-semibold text-amber-300">
          {error}
        </p>
      )}

      {loading ? (
        <p className="mt-8 text-sm font-medium text-slate-400">Loading…</p>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {stats.map((stat) => (
              <div key={stat.label} className={`${CARD} min-w-0 p-3 sm:p-4 md:p-5`}>
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className={`grid h-9 w-9 flex-none place-items-center rounded-xl ${stat.iconTone}`}>
                    <MetricIcon name={stat.icon} />
                  </span>
                  <div className="min-w-0 truncate text-sm font-semibold text-slate-200">{stat.label}</div>
                </div>
                <div className={`mt-3 text-3xl font-extrabold tabular-nums ${stat.tone}`}>{stat.value}</div>
                <div className="mt-1 text-xs font-medium leading-5 text-slate-400 sm:text-sm">{stat.hint}</div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-col gap-4 md:mt-6 md:grid md:grid-cols-2 md:gap-6">
            <section className={`${CARD} p-4 sm:p-5`}>
              <div className="flex items-center justify-between gap-3 border-b border-white/5 pb-4">
                <h2 className="text-lg font-bold sm:text-xl">Needs Attention</h2>
                <span className="shrink-0 rounded-full border border-amber-400/10 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-300">
                  {attention.length}
                </span>
              </div>
              {attention.length === 0 ? (
                <div className="flex min-h-[190px] flex-col items-center justify-center gap-3 py-5 text-center sm:flex-row sm:text-left">
                  <div className="grid h-28 w-28 flex-none place-items-center rounded-full bg-sky-500/5">
                    <AttentionIllustration />
                  </div>
                  <div className="max-w-sm">
                    <h3 className="text-base font-semibold text-slate-100">Everything looks good!</h3>
                    <p className="mt-1 text-sm leading-6 text-slate-400">No urgent issues at the moment.</p>
                  </div>
                </div>
              ) : (
                <ul className="mt-4 flex flex-col gap-3">
                  {attention.map((p) => (
                    <li key={p.id} className="flex min-w-0 items-center gap-3 rounded-2xl border border-white/5 bg-slate-950/30 px-3 py-3 text-sm">
                      <span className="h-2.5 w-2.5 flex-none rounded-full bg-amber-400" aria-hidden="true" />
                      <span className="min-w-0 flex-1 truncate font-semibold">{p.name}</span>
                      <span className="shrink-0 font-semibold text-amber-300">
                        {p.quantity > 0 ? `${p.quantity} left` : "Out of stock"}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {outOfStock.length > 0 && (
                <p className="mt-4 text-xs font-medium text-slate-400">
                  {outOfStock.length} item(s) are fully out of stock.
                </p>
              )}
            </section>

            <section className={`${CARD} p-4 sm:p-5`}>
              <div className="flex items-center justify-between gap-3 border-b border-white/5 pb-3">
                <h2 className="text-lg font-bold sm:text-xl">Recently Added</h2>
                <button
                  type="button"
                  onClick={onGoProducts}
                  className="inline-flex min-h-11 shrink-0 items-center rounded-lg px-2 text-sm font-semibold text-sky-300 hover:text-sky-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                >
                  View all
                </button>
              </div>
              {recent.length === 0 ? (
                <p className="mt-4 text-sm font-medium text-[#9AA6C4]">
                  No gadgets yet. Upload your first one.
                </p>
              ) : (
                <ul className="mt-4 flex flex-col gap-3">
                  {recent.map((p) => (
                    <li key={p.id} className="flex min-w-0 items-center gap-3 rounded-2xl border border-white/5 bg-slate-950/30 p-3">
                      <div className="grid h-20 w-20 flex-none place-items-center overflow-hidden rounded-xl bg-slate-800/80 sm:h-24 sm:w-24">
                        {p.images && p.images[0] ? (
                          <img src={p.images[0]} alt={p.name} className="h-full w-full object-contain p-1" />
                        ) : (
                          <svg aria-hidden="true" className="h-10 w-10 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                            <rect x="6" y="2.5" width="12" height="19" rx="2" />
                            <path d="M9 5h6m-4 13h2" />
                          </svg>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1">
                          <span className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-100">{p.name}</span>
                          <span className="shrink-0 whitespace-nowrap text-sm font-bold text-sky-300">{formatNaira(p.price)}</span>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                          <span className={
                            "shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold " +
                            (p.status === "live"
                              ? "bg-emerald-500/15 text-emerald-400"
                              : "border border-white/10 bg-slate-800 text-slate-300")
                          }>
                            {p.status === "live" ? "Live" : "Draft"}
                          </span>
                          <span className="text-xs font-medium text-slate-400">{addedLabel(p.createdAt)}</span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
