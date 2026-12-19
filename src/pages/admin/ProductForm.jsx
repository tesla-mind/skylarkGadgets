import { useEffect, useRef, useState } from "react";
import { getProduct, saveProduct, uploadImage } from "../../utils/admin/api.js";
import { CATEGORIES, CONDITIONS, COLORS, formatNaira } from "../../utils/admin/constants.js";

const LABEL = "text-xs font-bold uppercase tracking-wider text-[#9AA6C4]";
const INPUT =
  "mt-2 min-h-[48px] w-full rounded-xl border border-[#2A3A60] bg-[#0A1124] px-3.5 text-sm font-medium text-white placeholder:text-[#9AA6C4] focus:outline-none focus:ring-2 focus:ring-[#DDF94A]";
const ERR = "mt-1.5 text-sm font-semibold text-[#FB8B04] md:text-xs";
const MAX_PHOTOS = 5;

function pillClass(on) {
  return (
    "min-h-[44px] rounded-full border px-4 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DDF94A] " +
    (on
      ? "border-[#DDF94A] bg-[#DDF94A] font-bold text-[#0E0F0F]"
      : "border-[#1E2A45] bg-[#0F1830] text-white")
  );
}

export default function ProductForm({ productId, onDone }) {
  const editing = !!productId;
  const fileRef = useRef(null);
  const [original, setOriginal] = useState(null);
  const [loading, setLoading] = useState(editing);
  const [name, setName] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [condition, setCondition] = useState(CONDITIONS[0]);
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [colors, setColors] = useState([]);
  const [options, setOptions] = useState([]);
  const [images, setImages] = useState([]);
  const [errors, setErrors] = useState({});
  const [photoError, setPhotoError] = useState("");
  const [formError, setFormError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!productId) return;
    (async () => {
      try {
        const p = await getProduct(productId);
        if (!p) {
          setFormError("Product not found.");
        } else {
          setOriginal(p);
          setName(p.name || "");
          setCategory(p.category || CATEGORIES[0]);
          setCondition(p.condition || CONDITIONS[0]);
          setPrice(String(p.price ?? ""));
          setQuantity(String(p.quantity ?? ""));
          setColors(p.colors || []);
          setOptions((p.options || []).map((o) => ({ label: o.label, extraPrice: String(o.extraPrice ?? "") })));
          setImages(p.images || []);
        }
      } catch (e) {
        setFormError(e.message || "Could not load this product.");
      } finally {
        setLoading(false);
      }
    })();
  }, [productId]);

  async function addFiles(fileList) {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith("image/"));
    if (files.length === 0) return;
    const room = MAX_PHOTOS - images.length;
    if (room <= 0) {
      setPhotoError(`You can add up to ${MAX_PHOTOS} photos.`);
      return;
    }
    setPhotoError(files.length > room ? `Only ${room} more photo(s) fit. The rest were skipped.` : "");
    setUploading(true);
    try {
      const urls = [];
      for (const f of files.slice(0, room)) urls.push(await uploadImage(f));
      setImages((prev) => [...prev, ...urls]);
    } catch (e) {
      setPhotoError(e.message || "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  function toggleColor(c) {
    setColors((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  }

  function updateOption(i, key, value) {
    setOptions((prev) => prev.map((o, idx) => (idx === i ? { ...o, [key]: value } : o)));
  }

  function validate() {
    const e = {};
    if (!name.trim()) e.name = "Enter the product name.";
    if (!category) e.category = "Choose a category.";
    if (!price || Number(price) <= 0) e.price = "Enter a price above 0.";
    if (quantity !== "" && Number(quantity) < 0) e.quantity = "Quantity cannot be negative.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function submit(status) {
    setFormError("");
    if (!validate()) return;
    setBusy(true);
    try {
      await saveProduct({
        ...(original || {}),
        name: name.trim(),
        category,
        condition,
        price: Number(price),
        quantity: Number(quantity || 0),
        colors,
        options: options
          .filter((o) => o.label.trim())
          .map((o) => ({ label: o.label.trim(), extraPrice: Number(o.extraPrice || 0) })),
        images,
        status,
      });
      onDone();
    } catch (e) {
      setFormError(e.message || "Could not save. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <p className="text-sm font-medium text-[#9AA6C4]">Loading…</p>;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold md:text-3xl">
          {editing ? "Edit " : "Upload "}
          <span className="text-[#DDF94A]">{editing ? "gadget" : "stock"}</span>
        </h1>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap">
          <button type="button" onClick={onDone} className="min-h-[48px] w-full rounded-2xl border border-[#2A3A60] bg-[#0F1830] px-5 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DDF94A] sm:w-auto">
            Cancel
          </button>
          <button type="button" disabled={busy || uploading} onClick={() => submit("draft")} className="min-h-[48px] w-full rounded-2xl border border-[#2A3A60] bg-[#0F1830] px-5 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DDF94A] disabled:opacity-60 sm:w-auto">
            Save as draft
          </button>
          <button type="button" disabled={busy || uploading} onClick={() => submit("live")} className="min-h-[48px] w-full rounded-2xl bg-[#DDF94A] px-5 text-[15px] font-bold text-[#0E0F0F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DDF94A] disabled:opacity-60 sm:w-auto">
            {busy ? "Saving…" : "Publish to storefront"}
          </button>
        </div>
      </div>

      {formError && (
        <p role="alert" className="mt-4 text-sm font-semibold text-[#FB8B04]">
          {formError}
        </p>
      )}

      <div className="mt-6 grid min-w-0 items-start gap-6 md:grid-cols-[3fr_2fr]">
        <div className="min-w-0 rounded-3xl border border-[#1E2A45] bg-[#111A2E] p-4 sm:p-6">
          <span className={LABEL}>Product photos</span>
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              addFiles(e.dataTransfer.files);
            }}
            className="mt-2 flex flex-col items-center gap-1.5 rounded-2xl border-2 border-dashed border-[#2A3A60] bg-[#0A1124] p-4 text-center sm:p-8"
          >
            <b className="text-base">Drop photos here</b>
            <span className="text-sm font-medium text-[#9AA6C4] sm:text-[13px]">PNG or JPG, up to {MAX_PHOTOS} photos</span>
            <button type="button" disabled={uploading} onClick={() => fileRef.current && fileRef.current.click()} className="mt-2 min-h-[44px] rounded-xl border border-[#2A3A60] bg-[#0F1830] px-4 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DDF94A] disabled:opacity-60">
              {uploading ? "Uploading…" : "Browse files"}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              aria-label="Choose product photos"
              onChange={(e) => {
                addFiles(e.target.files);
                e.target.value = "";
              }}
            />
          </div>
          {photoError && <p role="alert" className={ERR}>{photoError}</p>}
          {images.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-3">
              {images.map((src, i) => (
                <li key={i} className="relative">
                  <img src={src} alt={`Product photo ${i + 1}`} className="h-20 w-20 rounded-xl border border-[#2A3A60] object-cover" />
                  <button
                    type="button"
                    aria-label={`Remove photo ${i + 1}`}
                    onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))}
                    className="absolute -right-2 -top-2 flex h-11 w-11 items-center justify-center rounded-full bg-[#FB8B04] text-sm font-bold text-[#0E0F0F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DDF94A]"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-5">
            <label htmlFor="pf-name" className={LABEL}>Product name</label>
            <input id="pf-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. iPhone 13 128GB" className={INPUT} />
            {errors.name && <p role="alert" className={ERR}>{errors.name}</p>}
          </div>

          <div className="mt-5 grid min-w-0 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pf-cat" className={LABEL}>Category</label>
              <select id="pf-cat" value={category} onChange={(e) => setCategory(e.target.value)} className={INPUT}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              {errors.category && <p role="alert" className={ERR}>{errors.category}</p>}
            </div>
            <div>
              <label htmlFor="pf-qty" className={LABEL}>Quantity in stock</label>
              <input id="pf-qty" type="number" min="0" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="0" className={INPUT} />
              {errors.quantity && <p role="alert" className={ERR}>{errors.quantity}</p>}
            </div>
          </div>

          <div className="mt-5">
            <span className={LABEL}>Condition</span>
            <div className="mt-2 flex flex-wrap gap-2">
              {CONDITIONS.map((c) => (
                <button key={c} type="button" aria-pressed={condition === c} onClick={() => setCondition(c)} className={pillClass(condition === c)}>
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5">
            <label htmlFor="pf-price" className={LABEL}>Starting price (₦)</label>
            <input id="pf-price" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))} placeholder="0" className={INPUT} />
            {errors.price && <p role="alert" className={ERR}>{errors.price}</p>}
          </div>

          <div className="mt-5">
            <span className={LABEL}>Finish / colours</span>
            <div className="mt-2 flex flex-wrap gap-3">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`Colour ${c}`}
                  aria-pressed={colors.includes(c)}
                  onClick={() => toggleColor(c)}
                  className={"h-11 w-11 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DDF94A] " + (colors.includes(c) ? "ring-[3px] ring-[#4B7BFF] ring-offset-2 ring-offset-[#111A2E]" : "")}
                  style={{ background: c }}
                />
              ))}
            </div>
          </div>

          <div className="mt-5">
            <span className={LABEL}>Options / bundles</span>
            {options.map((o, i) => (
              <div key={i} className="mt-2 grid grid-cols-2 items-center gap-2 sm:flex sm:flex-wrap">
                <input aria-label={`Option ${i + 1} name`} value={o.label} onChange={(e) => updateOption(i, "label", e.target.value)} placeholder="e.g. 512GB" className="col-span-2 min-h-[48px] w-full min-w-0 rounded-xl border border-[#2A3A60] bg-[#0A1124] px-3.5 text-sm font-medium text-white placeholder:text-[#9AA6C4] focus:outline-none focus:ring-2 focus:ring-[#DDF94A] sm:col-span-1 sm:flex-1" />
                <input aria-label={`Option ${i + 1} extra price`} inputMode="numeric" value={o.extraPrice} onChange={(e) => updateOption(i, "extraPrice", e.target.value.replace(/\D/g, ""))} placeholder="+₦ extra" className="min-h-[48px] w-full rounded-xl border border-[#2A3A60] bg-[#0A1124] px-3.5 text-sm font-medium text-white placeholder:text-[#9AA6C4] focus:outline-none focus:ring-2 focus:ring-[#DDF94A] sm:w-32" />
                <button type="button" onClick={() => setOptions((prev) => prev.filter((_, idx) => idx !== i))} className="min-h-[44px] w-full rounded-xl border border-[#2A3A60] bg-[#0F1830] px-3 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DDF94A] sm:w-auto">
                  Remove
                </button>
              </div>
            ))}
            <button type="button" onClick={() => setOptions((prev) => [...prev, { label: "", extraPrice: "" }])} className="mt-3 min-h-[44px] rounded-xl border border-[#2A3A60] bg-[#0F1830] px-4 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DDF94A]">
              + Add option
            </button>
          </div>
        </div>

        <div className="min-w-0 rounded-3xl border border-[#1E2A45] bg-[#111A2E] p-4 sm:p-6">
          <h2 className="mb-3.5 text-2xl font-bold md:text-3xl">Storefront preview</h2>
          <div className="overflow-hidden rounded-2xl border border-[#1E2A45] bg-[#0B1222]">
            <div className="relative flex h-[170px] items-center justify-center bg-[#14203B]">
              <span className="absolute left-3 top-3 rounded-full border border-[#1E2A45] bg-[#0A1124] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide">
                {condition}
              </span>
              {images[0] ? (
                <img src={images[0]} alt="" className="h-full w-full object-contain p-3 pt-10" />
              ) : (
                <div className="h-[90px] w-12 rounded-2xl border-4 border-[#4B7BFF] bg-[#0A1530]" aria-hidden="true" />
              )}
            </div>
            <div className="flex flex-col gap-1.5 p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#9AA6C4]">{category}</div>
              <div className="min-w-0 break-words text-base font-bold sm:text-[17px]">{name.trim() || "[Product name]"}</div>
              <div className="text-[13px] font-medium text-[#9AA6C4]">Starting at</div>
              <div className="text-xl font-extrabold text-[#4B7BFF]">{price ? formatNaira(price) : "₦ [Price]"}</div>
            </div>
          </div>
          <p className="my-4 flex items-start gap-2.5 text-sm font-medium text-[#C4CCE2] sm:text-[13px]">
            <span className="mt-1.5 h-2.5 w-2.5 flex-none rounded-full bg-[#FB8B04]" aria-hidden="true" />
            <span>
              Publishing saves this item. The home page loads its products from the store, so only items you publish here appear to shoppers. Drafts stay hidden.
            </span>
          </p>
          {editing && original && (
            <p className="text-sm font-semibold text-[#9AA6C4] sm:text-[13px]">
              Currently: {original.status === "live" ? "Live on storefront" : "Draft"}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
