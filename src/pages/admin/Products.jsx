import { useEffect, useState } from "react";
import { getProducts, setProductStatus, deleteProduct } from "../../utils/admin/api.js";
import { CATEGORIES, formatNaira } from "../../utils/admin/constants.js";

const ALL = "All gadgets";

function pillClass(on) {
  return (
    "min-h-[44px] rounded-full border px-4 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DDF94A] " +
    (on
      ? "border-[#DDF94A] bg-[#DDF94A] font-bold text-[#0E0F0F]"
      : "border-[#1E2A45] bg-[#0F1830] text-white")
  );
}

const smallBtn =
  "min-h-[44px] rounded-xl border border-[#2A3A60] bg-[#0F1830] px-4 text-sm font-semibold text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DDF94A]";

export default function Products({ onAdd, onEdit }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState(ALL);

  async function load() {
    try {
      const products = await getProducts();
      setError("");
      setItems(products);
    } catch (e) {
      setError(e.message || "Could not load products.");
    } finally {
      setLoading(false);
    }
  }

  async function toggle(p) {
    try {
      await setProductStatus(p.id, p.status === "live" ? "draft" : "live");
      await load();
    } catch (e) {
      setError(e.message);
    }
  }

  async function remove(p) {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    try {
      await deleteProduct(p.id);
      await load();
    } catch (e) {
      setError(e.message);
    }
  }

  const shown = filter === ALL ? items : items.filter((p) => p.category === filter);
  const liveCount = items.filter((p) => p.status === "live").length;

  useEffect(() => {
    let active = true;

    getProducts()
      .then((products) => {
        if (!active) return;
        setError("");
        setItems(products);
      })
      .catch((e) => {
        if (active) setError(e.message || "Could not load products.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold md:text-3xl">
            Manage <span className="text-[#DDF94A]">gadgets</span>
          </h1>
          <p className="mt-1 text-sm font-medium text-[#9AA6C4] md:text-[13px]">Showing {liveCount} verified finds</p>
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="min-h-[48px] w-full rounded-2xl bg-[#DDF94A] px-5 text-[15px] font-bold text-[#0E0F0F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DDF94A] sm:w-auto"
        >
          + Add gadget
        </button>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {[ALL, ...CATEGORIES].map((c) => (
          <button key={c} type="button" onClick={() => setFilter(c)} aria-pressed={filter === c} className={pillClass(filter === c)}>
            {c}
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="mt-5 text-sm font-semibold text-[#FB8B04]">
          {error}
        </p>
      )}

      {loading ? (
        <p className="mt-8 text-sm font-medium text-[#9AA6C4]">Loading…</p>
      ) : shown.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-[#1E2A45] bg-[#111A2E] p-8 text-center">
          <p className="text-sm font-medium text-[#9AA6C4]">
            {items.length === 0 ? "No gadgets yet. Upload your first one." : "No gadgets in this category yet."}
          </p>
          <button
            type="button"
            onClick={onAdd}
            className="mt-4 min-h-[48px] w-full rounded-2xl bg-[#DDF94A] px-5 text-[15px] font-bold text-[#0E0F0F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DDF94A] sm:w-auto"
          >
            + Add gadget
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          {shown.map((p) => (
            <article key={p.id} className="flex min-w-0 overflow-hidden rounded-3xl border border-[#1E2A45] bg-[#111A2E]">
              <div className="relative flex w-[120px] flex-none items-center justify-center bg-[#14203B] sm:w-[170px]">
                <span className="absolute left-3 top-3 rounded-full border border-[#1E2A45] bg-[#0A1124] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide">
                  {p.condition}
                </span>
                {p.images && p.images[0] ? (
                  <img src={p.images[0]} alt={p.name} className="h-full max-h-[240px] w-full object-contain p-3 pt-10" />
                ) : (
                  <div className="mt-6 h-[104px] w-14 rounded-[18px] border-4 border-[#4B7BFF] bg-[#0A1530]" aria-hidden="true" />
                )}
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-2 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 break-words text-[11px] font-bold uppercase tracking-wider text-[#9AA6C4]">{p.category}</div>
                  {p.status === "draft" && (
                    <span className="rounded-full bg-[#FB8B04] px-2.5 py-0.5 text-xs font-bold text-[#0E0F0F]">Draft</span>
                  )}
                </div>
                <div className="min-w-0 break-words text-base font-bold sm:text-[17px]">{p.name}</div>
                <div className="flex gap-1.5" aria-hidden="true">
                  {(p.colors || []).map((c) => (
                    <i key={c} className="block h-4 w-4 rounded-full" style={{ background: c }} />
                  ))}
                </div>
                <div className="text-sm font-medium text-[#9AA6C4] sm:text-[13px]">Starting at</div>
                <div className="text-xl font-extrabold text-[#4B7BFF]">{formatNaira(p.price)}</div>
                <div className={"text-sm font-bold md:text-xs " + (p.quantity > 0 ? "text-[#DDF94A]" : "text-[#FB8B04]")}>
                  {p.quantity > 0 ? `In stock · ${p.quantity} left` : "Out of stock"}
                </div>
                <div className="mt-auto flex flex-col gap-2 pt-2 sm:flex-row sm:flex-wrap">
                  <button type="button" onClick={() => onEdit(p.id)} className={smallBtn}>Edit</button>
                  <button type="button" onClick={() => toggle(p)} className={smallBtn}>
                    {p.status === "live" ? "Hide" : "Show"}
                  </button>
                  <button type="button" onClick={() => remove(p)} className={smallBtn}>Delete</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
