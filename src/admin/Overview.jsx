import { useEffect, useState } from "react";
import { getProducts } from "./api";
import { formatNaira } from "./constants";

const CARD = "rounded-3xl border border-[#1E2A45] bg-[#111A2E] p-4 sm:p-5";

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
    ["Live products", live.length, "Published to the storefront"],
    ["Draft items", drafts.length, "Hidden from shoppers"],
    ["Low stock", lowStock.length, "1–3 units left"],
    ["Units in stock", units, "Across all gadgets"],
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold md:text-3xl">
            Store <span className="text-[#DDF94A]">overview</span>
          </h1>
          <p className="mt-1 text-sm font-medium text-[#9AA6C4] md:text-[13px]">
            Showing {live.length} verified finds
          </p>
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="min-h-[48px] rounded-2xl bg-[#DDF94A] px-5 text-[15px] font-bold text-[#0E0F0F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DDF94A]"
        >
          + Add gadget
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-5 text-sm font-semibold text-[#FB8B04]">
          {error}
        </p>
      )}

      {loading ? (
        <p className="mt-8 text-sm font-medium text-[#9AA6C4]">Loading…</p>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            {stats.map(([label, value, hint]) => (
              <div key={label} className={CARD}>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#9AA6C4]">{label}</div>
                <div className="mt-1 text-3xl font-extrabold">{value}</div>
                <div className="mt-1 text-sm font-medium text-[#9AA6C4] md:text-[12px]">{hint}</div>
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className={CARD}>
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">Needs attention</h2>
                <span className="rounded-full bg-[#FB8B04] px-2.5 py-0.5 text-xs font-bold text-[#0E0F0F]">
                  {attention.length}
                </span>
              </div>
              {attention.length === 0 ? (
                <p className="mt-4 text-sm font-medium text-[#9AA6C4]">Everything looks good.</p>
              ) : (
                <ul className="mt-4 flex flex-col gap-3">
                  {attention.map((p) => (
                    <li key={p.id} className="flex items-center gap-3 text-sm">
                      <span className="h-2.5 w-2.5 flex-none rounded-full bg-[#FB8B04]" aria-hidden="true" />
                      <span className="min-w-0 flex-1 truncate font-semibold">{p.name}</span>
                      <span className="font-bold text-[#FB8B04]">
                        {p.quantity > 0 ? `${p.quantity} left` : "Out of stock"}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {outOfStock.length > 0 && (
                <p className="mt-4 text-[12px] font-medium text-[#9AA6C4]">
                  {outOfStock.length} item(s) are fully out of stock.
                </p>
              )}
            </div>

            <div className={CARD}>
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">Recently added</h2>
                <button
                  type="button"
                  onClick={onGoProducts}
                  className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[#4B7BFF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DDF94A]"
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
                    <li key={p.id} className="flex min-w-0 items-center gap-3">
                      <span className="min-w-0 flex-1 truncate text-sm font-semibold">{p.name}</span>
                      <span className="shrink-0 whitespace-nowrap text-sm font-extrabold text-[#4B7BFF]">{formatNaira(p.price)}</span>
                      <span
                        className={
                          "shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold " +
                          (p.status === "live"
                            ? "bg-[#DDF94A] text-[#0E0F0F]"
                            : "bg-[#0F1830] text-[#C4CCE2] border border-[#2A3A60]")
                        }
                      >
                        {p.status === "live" ? "Live" : "Draft"}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
