import { useEffect, useMemo, useRef, useState } from "react"
import { useNavigate, useOutletContext } from "react-router-dom"
import {
  FiCheck,
  FiDownload,
  FiBox,
  FiImage,
  FiPlus,
  FiTag,
  FiUpload,
  FiX,
} from "react-icons/fi"
import {
  getAttributes,
  getBrands,
  getCategories,
  getProduct,
  getProducts,
  saveProduct,
  setProductStatus,
  uploadImage,
} from "../../utils/admin/api.js"
import { formatNaira } from "../../utils/admin/constants.js"
import { CSV_HEADERS, createCsvTemplate, parseCsv } from "../../utils/admin/csv.js"
import { productMatchesSearch } from "../../utils/admin/search.js"

const INPUT = "mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
const CARD = "rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
const PAGE_SIZE = 5

function emptyForm() {
  return {
    name: "",
    category: "",
    condition: "",
    price: "",
    specs: [],
    description: "",
    images: [],
    isActive: true,
  }
}

function productSpecs(value) {
  if (!Array.isArray(value)) return []
  return value.map((spec) => {
    if (typeof spec === "string") {
      const separator = spec.indexOf(":")
      return separator < 0
        ? { label: "", value: spec.trim() }
        : { label: spec.slice(0, separator).trim(), value: spec.slice(separator + 1).trim() }
    }
    return {
      label: String(spec?.label || spec?.key || "").trim(),
      value: String(spec?.value || spec?.text || "").trim(),
    }
  }).filter((spec) => spec.label || spec.value)
}

function formFromProduct(product) {
  const images = Array.isArray(product.images)
    ? product.images.map((image) => typeof image === "string"
      ? image
      : image.url || image.secureUrl || image.secure_url || image.imageUrl || "")
      .filter(Boolean).slice(0, 4)
    : [product.image || product.imageUrl].filter((image) => typeof image === "string" && image).slice(0, 4)

  return {
    name: product.name || "",
    category: typeof product.category === "object"
      ? product.category.slug || product.category.id || product.category._id || ""
      : product.category || "",
    condition: product.condition || "",
    price: product.price == null ? "" : String(product.price),
    specs: productSpecs(product.specs),
    description: product.description || "",
    images,
    isActive: Boolean(product.isActive),
  }
}

function slugify(value) {
  return String(value || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

function uniqueSlug(name, products, currentId) {
  const base = slugify(name) || "new-product"
  const existing = new Set(products.filter((product) => product.id !== currentId).map((product) => product.slug))
  let candidate = base
  let suffix = 2
  while (existing.has(candidate)) {
    candidate = `${base}-${suffix}`
    suffix += 1
  }
  return candidate
}

function parseSpecifications(value) {
  return String(value || "").split(";").map((entry) => {
    const separator = entry.indexOf(":")
    if (separator < 0) return null
    const label = entry.slice(0, separator).trim()
    const specValue = entry.slice(separator + 1).trim()
    return label && specValue ? { label, value: specValue } : null
  }).filter(Boolean)
}

function csvImages(value) {
  return String(value || "").split("|").map((image) => image.trim()).filter(Boolean)
}

function csvProductPreview(row, rowNumber, categories) {
  const errors = []
  const name = String(row.name || "").trim()
  const categoryValue = String(row.category || "").trim().toLowerCase()
  const category = categories.find((item) => item.slug === categoryValue || item.title.toLowerCase() === categoryValue)
  const conditionValue = String(row.condition || "").trim()
  const condition = conditionValue
  const priceValue = String(row.price || "").trim()
  const price = priceValue ? Number(priceValue) : null
  const images = csvImages(row.images)
  const isActiveValue = String(row.isActive || "").trim().toLowerCase()
  const isActive = isActiveValue === "true" ? true : isActiveValue === "false" ? false : null

  if (!name) errors.push("Product name is required.")
  if (!category) errors.push("Choose a valid category.")
  if (!condition) errors.push("Choose a condition.")
  if (priceValue && (!Number.isFinite(price) || price < 0)) errors.push("Price must be a non-negative number.")
  if (images.length > 4) errors.push("Add no more than 4 images.")
  if (images.length) errors.push("CSV image URLs cannot be registered. Leave Images blank and add photos in the product editor.")
  if (isActive && !images.length) errors.push("Import without images as inactive, then add photos before activating.")
  if (isActive === null) errors.push('isActive must be "true" or "false".')

  return {
    rowNumber,
    name,
    categoryId: category?.id || category?._id || "",
    category: category?.title || categoryValue || "—",
    condition: condition || conditionValue || "—",
    imageCount: images.length,
    errors,
    product: {
      name,
      category: category?.slug || "",
      condition: condition || "",
      price: priceValue ? price : null,
      specs: parseSpecifications(row.specifications),
      description: String(row.description || "").trim(),
      isActive: false,
    },
  }
}

function ProductPhoto({ src, alt = "", className = "" }) {
  return (
    <div className={`grid place-items-center overflow-hidden bg-slate-50 ${className}`}>
      {src
        ? <img src={src} alt={alt} className="h-full w-full object-contain" />
        : <div className="grid h-full w-full place-items-center border border-dashed border-slate-300 text-slate-400"><FiImage aria-hidden className="text-xl" /></div>}
    </div>
  )
}

function ProductStatus({ isActive }) {
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{isActive ? "Active" : "Inactive"}</span>
}

function canPublishProduct(product) {
  const images = product.images?.length || (product.image ? 1 : 0)
  return Boolean(product.name?.trim() && product.category && product.condition && images >= 1 && images <= 4)
}

export default function ProductForm({ productId, onDone }) {
  const navigate = useNavigate()
  const outletContext = useOutletContext() || {}
  const searchQuery = outletContext.searchQuery || ""
  const fileRef = useRef(null)
  const csvRef = useRef(null)
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [pendingImages, setPendingImages] = useState([])
  const pendingImagesRef = useRef(pendingImages)
  pendingImagesRef.current = pendingImages
  const [loading, setLoading] = useState(true)
  const [mode, setMode] = useState("single")
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [pageError, setPageError] = useState("")
  const [imageError, setImageError] = useState("")
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [success, setSuccess] = useState("")
  const [selectedImage, setSelectedImage] = useState(0)
  const [specEditorOpen, setSpecEditorOpen] = useState(false)
  const [specDraft, setSpecDraft] = useState({ label: "", value: "" })
  const [csvRows, setCsvRows] = useState([])
  const [csvError, setCsvError] = useState("")
  const [csvMessage, setCsvMessage] = useState("")
  const [page, setPage] = useState(1)
  const editing = Boolean(productId)

  useEffect(() => () => {
    pendingImagesRef.current.forEach((image) => URL.revokeObjectURL(image.previewUrl))
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([
      getProducts(),
      getCategories(),
      getBrands(),
      getAttributes(),
      productId ? getProduct(productId) : Promise.resolve(null),
    ])
      .then(([products, availableCategories, , , fetchedProduct]) => {
        if (!active) return
        setItems(products)
        setCategories(availableCategories)
        if (productId) {
          const product = fetchedProduct || products.find((item) => item.id === productId)
          if (product) setForm(formFromProduct(product))
          else setPageError("Product not found in the admin catalog.")
        }
      })
      .catch((error) => {
        if (active) setPageError(error.message || "Could not load products.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [productId])

  const filteredItems = useMemo(() => items
    .filter((product) => productMatchesSearch(product, searchQuery))
    .sort((a, b) => String(b.updatedAt || b.createdAt || "").localeCompare(String(a.updatedAt || a.createdAt || ""))), [items, searchQuery])
  const pageCount = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const visibleItems = filteredItems.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
  const activeCount = items.filter((product) => product.isActive).length
  const inactiveCount = items.filter((product) => !product.isActive).length
  const categoryCount = categories.length
  const selectedPhoto = form.images[selectedImage] || ""
  const publishReady = Boolean(
    form.images.length >= 1
    && form.images.length <= 4
    && form.name.trim()
    && form.category
    && form.condition,
  )
  const priceError = form.price.trim() !== ""
    && (!Number.isFinite(Number(form.price)) || Number(form.price) < 0)

  function updateField(key, value) {
    setForm((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: "" }))
    setSuccess("")
  }

  async function handleImageFiles(fileList) {
    const files = Array.from(fileList || [])
    if (!files.length) return
    setImageError("")
    setSuccess("")
    const slots = Math.max(0, 4 - form.images.length)
    if (files.length > slots) setImageError("Maximum 4 images allowed per product.")
    if (slots === 0) return

    const accepted = files.slice(0, slots)
    const invalid = accepted.find((file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type))
    if (invalid) {
      setImageError(`"${invalid.name}" is not a JPG, PNG, or WEBP image.`)
      return
    }

    setUploading(true)
    try {
      const prepared = await Promise.all(accepted.map(async (file) => {
        if (file.size > 10 * 1024 * 1024) {
          throw new Error(`"${file.name}" exceeds the 10 MiB image limit.`)
        }
        if (typeof createImageBitmap !== "function") {
          throw new Error("Image dimension validation is not supported in this browser.")
        }
        const bitmap = await createImageBitmap(file)
        const valid = bitmap.width <= 1600 && bitmap.height <= 1600
        bitmap.close()
        if (!valid) throw new Error(`"${file.name}" exceeds 1600 × 1600 pixels.`)
        return { file, previewUrl: URL.createObjectURL(file) }
      }))
      setPendingImages((current) => [...current, ...prepared])
      setForm((current) => ({
        ...current,
        images: [...current.images, ...prepared.map((image) => image.previewUrl)].slice(0, 4),
      }))
    } catch (error) {
      setImageError(error.message || "Could not prepare the selected images.")
    } finally {
      setUploading(false)
    }
  }

  function removeImage(index) {
    const image = form.images[index]
    const pending = pendingImages.find((item) => item.previewUrl === image)
    if (pending) {
      URL.revokeObjectURL(pending.previewUrl)
      setPendingImages((current) => current.filter((item) => item !== pending))
    }
    setForm((current) => ({
      ...current,
      images: current.images.filter((_, imageIndex) => imageIndex !== index),
    }))
    setSelectedImage((current) => {
      if (index < current) return current - 1
      if (index === current) return Math.max(0, current - 1)
      return current
    })
    setImageError("")
  }

  function setCover(index) {
    setForm((current) => ({
      ...current,
      images: [current.images[index], ...current.images.filter((_, imageIndex) => imageIndex !== index)],
    }))
    setSelectedImage(0)
  }

  function addSpecification() {
    const label = specDraft.label.trim()
    const value = specDraft.value.trim()
    if (!label || !value) {
      setErrors((current) => ({ ...current, specs: "Enter both a label and a value." }))
      return
    }
    setForm((current) => ({ ...current, specs: [...current.specs, { label, value }] }))
    setSpecDraft({ label: "", value: "" })
    setSpecEditorOpen(false)
    setErrors((current) => ({ ...current, specs: "" }))
  }

  function validateProduct() {
    const nextErrors = {}
    if (!form.name.trim()) nextErrors.name = "Product name is required."
    if (!categories.some((category) => category.slug === form.category)) nextErrors.category = "Choose a category."
    if (!form.condition.trim()) nextErrors.condition = "Enter a condition."
    if (form.images.length < 1 || form.images.length > 4) nextErrors.images = "Add between 1 and 4 product images."
    if (priceError) nextErrors.price = "Enter a valid non-negative price."
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  async function submitProduct(isActive) {
    setPageError("")
    setSuccess("")
    if (isActive && !form.isActive) return
    if (isActive && !validateProduct()) return
    if (priceError) {
      setErrors((current) => ({ ...current, price: "Enter a valid non-negative price." }))
      return
    }

    const slug = uniqueSlug(form.name, items, productId)
    const preparedImages = form.images.slice(0, 4)
    const hasPendingUploads = preparedImages.some((image) =>
      pendingImages.some((pending) => pending.previewUrl === image))
    const payload = {
      ...(productId ? { id: productId } : {}),
      name: form.name.trim(),
      slug,
      condition: form.condition,
      price: form.price === "" ? null : Number(form.price),
      specs: form.specs.map(({ label, value }) => ({ label: label.trim(), value: value.trim() })),
      description: form.description.trim(),
      isActive: Boolean(isActive && !hasPendingUploads),
    }

    setBusy(true)
    try {
      const selectedCategory = categories.find((category) => category.slug === form.category)
      const categoryId = selectedCategory?.id || selectedCategory?._id
      if (!categoryId) throw new Error("The selected category is missing its backend id.")
      const saved = await saveProduct(payload, { categoryId })
      const savedProductId = saved?.id || saved?._id || saved?.product?.id || productId
      if (!savedProductId) throw new Error("The product response did not include an id.")
      for (const [index, image] of preparedImages.entries()) {
        const pending = pendingImages.find((item) => item.previewUrl === image)
        if (!pending) continue
        const uploadedUrl = await uploadImage(savedProductId, pending.file, {
          altText: form.name.trim(),
          isPrimary: index === 0,
          sortOrder: index,
        })
        setForm((current) => ({
          ...current,
          images: current.images.map((currentImage) => currentImage === image ? uploadedUrl : currentImage),
        }))
        setPendingImages((current) => current.filter((item) => item !== pending))
        URL.revokeObjectURL(pending.previewUrl)
      }
      if (isActive && hasPendingUploads) await setProductStatus(savedProductId, true)
      setItems(await getProducts())
      setSuccess(isActive ? "Product activated." : "Product saved as inactive.")
      if (editing) {
        onDone?.()
      } else if (isActive) {
        setForm(emptyForm())
        pendingImages.forEach((image) => URL.revokeObjectURL(image.previewUrl))
        setPendingImages([])
        setSelectedImage(0)
      }
    } catch (error) {
      setPageError(error.message || "Could not save this product.")
    } finally {
      setBusy(false)
    }
  }

  function buildCsvPreview(rows) {
    return rows.map((row, index) => csvProductPreview(row, index + 2, categories))
  }

  async function handleCsvFile(file) {
    setCsvError("")
    setCsvMessage("")
    setCsvRows([])
    if (!file) return
    if (!file.name.toLowerCase().endsWith(".csv")) {
      setCsvError("Choose a .csv file.")
      return
    }
    try {
      setCsvRows(buildCsvPreview(parseCsv(await file.text())))
    } catch (error) {
      setCsvError(error.message || "Could not parse this CSV.")
    }
  }

  function saveCsvTemplate() {
    const blob = new Blob([createCsvTemplate()], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = "skylarks-products-template.csv"
    anchor.click()
    URL.revokeObjectURL(url)
  }

  async function importValidRows() {
    const validRows = csvRows.filter((row) => row.errors.length === 0)
    if (!validRows.length) return
    setBusy(true)
    setCsvError("")
    setCsvMessage("")
    let imported = 0
    let latestProducts = [...items]
    try {
      for (const row of validRows) {
        const payload = {
          ...row.product,
          slug: uniqueSlug(row.product.name, latestProducts),
        }
        const saved = await saveProduct(payload, { categoryId: row.categoryId })
        latestProducts = [...latestProducts, saved || payload]
        imported += 1
      }
      setItems(await getProducts())
      setCsvMessage(`Imported ${imported} product${imported === 1 ? "" : "s"}.`)
    } catch (error) {
      setCsvError(`Import stopped after ${imported} product${imported === 1 ? "" : "s"}: ${error.message || "request failed"}`)
      try {
        setItems(await getProducts())
      } catch (refreshError) {
        setCsvError((current) => `${current} Catalog refresh failed: ${refreshError.message || "unknown error"}`)
      }
    } finally {
      setBusy(false)
    }
  }

  async function toggleProduct(product) {
    setPageError("")
    if (!product.isActive && !canPublishProduct(product)) {
      setPageError("Complete the product name, category, condition, and add 1–4 photos before activating.")
      return
    }
    try {
      await setProductStatus(product.id, !product.isActive)
      setItems(await getProducts())
    } catch (error) {
      setPageError(error.message || "Could not update product status.")
    }
  }

  if (loading) return <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">Loading catalog…</p>

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#1456F0]">Admin workspace</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">{editing ? "Edit Product" : "Post Product"}</h1>
          <p className="mt-1 text-sm text-slate-500">Add and manage products in your catalog.</p>
        </div>
        <button type="button" onClick={saveCsvTemplate} className="hidden min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 sm:inline-flex">
          <FiDownload aria-hidden /> Download Template
        </button>
      </header>

      {pageError && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{pageError}</p>}
      {success && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">{success}</p>}

      <section aria-label="Catalog summary" className="grid grid-cols-3 gap-3">
        {[
          ["Active Products", activeCount, FiBox, "text-[#1456F0]"],
          ["Categories", categoryCount, FiTag, "text-violet-700"],
          ["Inactive Products", inactiveCount, FiCheck, "text-slate-600"],
        ].map(([label, value, Icon, tone]) => (
          <article key={label} className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 sm:text-sm">
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-50 ${tone}`}><Icon aria-hidden /></span>
              <span className="truncate">{label}</span>
            </div>
            <p className={`mt-3 text-2xl font-bold tabular-nums ${tone}`}>{value}</p>
          </article>
        ))}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-2">
        <div role="tablist" aria-label="Product entry mode" className="grid w-full grid-cols-2 gap-1 sm:w-auto">
          <button type="button" role="tab" aria-selected={mode === "single"} onClick={() => setMode("single")} className={`min-h-10 rounded-lg px-4 text-sm font-semibold ${mode === "single" ? "bg-[#1456F0] text-white" : "text-slate-600 hover:bg-slate-50"}`}>Single Product</button>
          <button type="button" role="tab" aria-selected={mode === "bulk"} onClick={() => setMode("bulk")} className={`min-h-10 rounded-lg px-4 text-sm font-semibold ${mode === "bulk" ? "bg-[#1456F0] text-white" : "text-slate-600 hover:bg-slate-50"}`}>Bulk Upload CSV</button>
        </div>
        <button type="button" onClick={saveCsvTemplate} className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 sm:w-auto">
          <FiDownload aria-hidden /> Template
        </button>
      </div>

      {mode === "single" ? (
        <>
          <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(290px,0.9fr)]">
            <section className={`${CARD} min-w-0`}>
              <div className="mb-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-bold">{editing ? "Edit Product" : "Post New Product"}</h2>
                  {editing && <button type="button" onClick={() => (onDone ? onDone() : navigate("/admin/products"))} className="min-h-8 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>}
                </div>
                <p className="mt-1 text-sm text-slate-500">Add a product with up to 4 photos</p>
              </div>

              <form onSubmit={(event) => { event.preventDefault(); submitProduct(true) }} className="space-y-4">
                <section>
                  <div className="flex items-center justify-between gap-3">
                    <label className="text-sm font-semibold">Product Images <span className="text-rose-600">*</span></label>
                    <span className="text-xs font-medium tabular-nums text-slate-500">{form.images.length} / 4</span>
                  </div>
                  <div
                    className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4"
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={(event) => { event.preventDefault(); handleImageFiles(event.dataTransfer.files) }}
                  >
                    {form.images.map((image, index) => (
                      <div key={`${image.slice(0, 40)}-${index}`} className="group relative aspect-square overflow-hidden rounded-lg border border-slate-200 bg-white">
                        <img src={image} alt={`${form.name || "Product"} photo ${index + 1}`} className="h-full w-full object-contain" />
                        {index === 0
                          ? <span className="absolute bottom-2 left-2 rounded-md bg-[#1456F0] px-2 py-1 text-[10px] font-bold text-white">Cover</span>
                          : <button type="button" onClick={() => setCover(index)} className="absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-white/95 px-2 py-1 text-[10px] font-semibold text-slate-700 shadow-sm hover:text-[#1456F0]">Set Cover</button>}
                        <button type="button" onClick={() => removeImage(index)} aria-label={`Remove product photo ${index + 1}`} className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full border border-slate-200 bg-white/95 text-slate-600 shadow-sm hover:text-rose-600">
                          <FiX aria-hidden />
                        </button>
                      </div>
                    ))}
                    {form.images.length < 4 && (
                      <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        disabled={uploading}
                        className="flex aspect-square flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-2 text-center transition hover:border-blue-400 hover:bg-blue-50/40 disabled:opacity-60"
                      >
                        <FiUpload aria-hidden className="text-lg text-slate-500" />
                        <span className="mt-2 text-xs font-semibold text-slate-700">{uploading ? "Preparing…" : "+ Add photo"}</span>
                        <span className="mt-1 text-[10px] text-slate-500">{4 - form.images.length} slot{4 - form.images.length === 1 ? "" : "s"} left (max 4)</span>
                      </button>
                    )}
                  </div>
                  <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" aria-label="Add product images" onChange={(event) => { handleImageFiles(event.target.files); event.target.value = "" }} />
                  <p className="mt-2 text-xs text-slate-500">JPG, PNG, or WEBP · Up to 4 images per product</p>
                  {imageError && <p role="alert" className="mt-1 text-xs font-medium text-rose-600">{imageError}</p>}
                  {errors.images && <p role="alert" className="mt-1 text-xs font-medium text-rose-600">{errors.images}</p>}
                </section>

                <div>
                  <label htmlFor="admin-name" className="text-sm font-semibold">Product Name <span className="text-rose-600">*</span></label>
                  <input id="admin-name" required value={form.name} onChange={(event) => updateField("name", event.target.value)} placeholder="Enter product name" className={INPUT} />
                  {errors.name && <p role="alert" className="mt-1 text-xs text-rose-600">{errors.name}</p>}
                  {form.name.trim() && <p className="mt-1 text-xs text-slate-500">Slug: {uniqueSlug(form.name, items, productId)}</p>}
                </div>

                <div className="grid min-w-0 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="admin-category" className="text-sm font-semibold">Category <span className="text-rose-600">*</span></label>
                    <select id="admin-category" required value={form.category} onChange={(event) => updateField("category", event.target.value)} className={INPUT}>
                      <option value="">Select category...</option>
                      {categories.map((category) => <option key={category.slug} value={category.slug}>{category.title}</option>)}
                    </select>
                    {!categories.length && <p className="mt-1 text-xs text-slate-500">Data not available yet.</p>}
                    {errors.category && <p role="alert" className="mt-1 text-xs text-rose-600">{errors.category}</p>}
                  </div>
                  <div>
                    <label htmlFor="admin-condition" className="text-sm font-semibold">Condition <span className="text-rose-600">*</span></label>
                    <input id="admin-condition" required value={form.condition} onChange={(event) => updateField("condition", event.target.value)} placeholder="Enter condition" className={INPUT} />
                    {errors.condition && <p role="alert" className="mt-1 text-xs text-rose-600">{errors.condition}</p>}
                  </div>
                </div>

                <div>
                  <label htmlFor="admin-price" className="text-sm font-semibold">Price (₦)</label>
                  <input id="admin-price" type="number" min="0" step="any" value={form.price} onChange={(event) => updateField("price", event.target.value)} placeholder="Optional" className={INPUT} />
                  {errors.price && <p role="alert" className="mt-1 text-xs text-rose-600">{errors.price}</p>}
                </div>

                <section>
                  <div className="flex flex-wrap items-baseline gap-2">
                    <h3 className="text-sm font-semibold">Specifications</h3>
                    <span className="text-xs text-slate-500">(Optional)</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">Leave blank for items without specs (e.g., audio)</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {form.specs.map((spec, index) => (
                      <span key={`${spec.label}-${spec.value}-${index}`} className="inline-flex max-w-full items-center gap-1 rounded-full border border-slate-200 bg-slate-50 py-1 pl-3 pr-1 text-xs text-slate-700">
                        <span className="truncate">{spec.label}: {spec.value}</span>
                        <button type="button" onClick={() => updateField("specs", form.specs.filter((_, specIndex) => specIndex !== index))} aria-label={`Remove ${spec.label} specification`} className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-slate-500 hover:bg-white hover:text-rose-600"><FiX aria-hidden /></button>
                      </span>
                    ))}
                    {!specEditorOpen && (
                      <button type="button" onClick={() => setSpecEditorOpen(true)} className="inline-flex min-h-8 items-center gap-1 rounded-full border border-dashed border-slate-300 px-3 text-xs font-semibold text-slate-600 hover:border-blue-400 hover:text-blue-700"><FiPlus aria-hidden />Add spec</button>
                    )}
                  </div>
                  {specEditorOpen && (
                    <div className="mt-3 grid gap-2 rounded-lg border border-dashed border-slate-300 p-3 sm:grid-cols-[1fr_1fr_auto_auto]">
                      <input aria-label="Specification label" value={specDraft.label} onChange={(event) => setSpecDraft((current) => ({ ...current, label: event.target.value }))} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addSpecification() } }} placeholder="Label" className="min-h-9 min-w-0 rounded-md border border-slate-200 px-2.5 text-sm outline-none focus:border-blue-500" />
                      <input aria-label="Specification value" value={specDraft.value} onChange={(event) => setSpecDraft((current) => ({ ...current, value: event.target.value }))} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addSpecification() } }} placeholder="Value" className="min-h-9 min-w-0 rounded-md border border-slate-200 px-2.5 text-sm outline-none focus:border-blue-500" />
                      <button type="button" onClick={addSpecification} className="min-h-9 rounded-md bg-[#1456F0] px-3 text-xs font-semibold text-white hover:bg-blue-700">Add</button>
                      <button type="button" onClick={() => { setSpecEditorOpen(false); setSpecDraft({ label: "", value: "" }); setErrors((current) => ({ ...current, specs: "" })) }} className="min-h-9 rounded-md border border-slate-200 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
                    </div>
                  )}
                  {errors.specs && <p role="alert" className="mt-1 text-xs text-rose-600">{errors.specs}</p>}
                </section>

                <div>
                  <label htmlFor="admin-description" className="text-sm font-semibold">Short Description</label>
                  <textarea id="admin-description" rows="3" value={form.description} onChange={(event) => updateField("description", event.target.value)} placeholder="A short product description" className={`${INPUT} min-h-20 resize-y py-2.5`} />
                </div>
              </form>
            </section>

            <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
              <section className={CARD}>
                <h2 className="text-base font-bold">Storefront Preview</h2>
                <div className="mt-4 rounded-lg border border-slate-200 bg-white p-3">
                  <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-3 sm:grid-cols-[112px_minmax(0,1fr)]">
                    <ProductPhoto src={selectedPhoto} alt={form.name ? `${form.name} preview` : "Product photo preview"} className="aspect-square rounded-md border border-slate-100" />
                    <div className="min-w-0 py-1">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{categories.find((item) => item.slug === form.category)?.title || "CATEGORY"}</p>
                      <p className="mt-1 break-words text-sm font-bold text-slate-900">{form.name || "Data not available yet."}</p>
                      <p className="mt-1 text-sm font-bold tabular-nums">{form.price.trim() ? formatNaira(Number(form.price)) : "—"}</p>
                      {form.specs.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {form.specs.map((spec, index) => <span key={`${spec.label}-${index}`} className="max-w-full truncate rounded-full bg-slate-100 px-2 py-1 text-[10px] text-slate-600">{spec.label}: {spec.value}</span>)}
                        </div>
                      )}
                      {form.description.trim() && <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">{form.description}</p>}
                    </div>
                  </div>
                  {form.images.length > 1 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {form.images.map((image, index) => (
                        <button key={`${image.slice(0, 40)}-preview-${index}`} type="button" onClick={() => setSelectedImage(index)} aria-label={`Preview product image ${index + 1}`} aria-pressed={selectedImage === index} className={`h-12 w-12 overflow-hidden rounded-md border bg-white ${selectedImage === index ? "border-2 border-[#1456F0]" : "border-slate-200"}`}>
                          <img src={image} alt="" className="h-full w-full object-contain" />
                        </button>
                      ))}
                    </div>
                  )}
                  <p className="mt-3 text-[10px] italic text-slate-500">Read-only preview · No ordering in admin</p>
                </div>
              </section>

              <section className={CARD}>
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor="admin-active-toggle" className="text-sm font-semibold">Active on Storefront</label>
                  <button id="admin-active-toggle" type="button" role="switch" aria-checked={form.isActive} onClick={() => updateField("isActive", !form.isActive)} className={`relative h-7 w-12 rounded-full transition ${form.isActive ? "bg-emerald-500" : "bg-slate-300"}`}>
                    <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${form.isActive ? "left-6" : "left-1"}`} />
                  </button>
                </div>
                <button type="button" disabled={!publishReady || !form.isActive || priceError || busy || uploading} onClick={() => submitProduct(true)} className="mt-4 min-h-11 w-full rounded-lg bg-[#1456F0] px-4 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400">
                  {busy ? "Saving…" : "Activate Product"}
                </button>
                <p className="mt-2 text-center text-xs text-slate-500">
                  {!publishReady ? "Fill all required (*) fields to activate" : !form.isActive ? "Turn on Active on Storefront to activate" : priceError ? "Enter a valid price to activate" : "Ready to activate"}
                </p>
                <button type="button" disabled={busy || uploading} onClick={() => submitProduct(false)} className="mt-3 min-h-11 w-full rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60">
                  {busy ? "Saving…" : "Save as Inactive"}
                </button>
              </section>
            </aside>
          </div>

          <section className={CARD}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold">Recent Catalog Uploads</h2>
                <p className="mt-1 text-xs text-slate-500">{filteredItems.length} matching catalog item(s)</p>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>{currentPage} of {pageCount}</span>
                <button type="button" aria-label="Previous page" disabled={currentPage <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))} className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 disabled:opacity-40">‹</button>
                <button type="button" aria-label="Next page" disabled={currentPage >= pageCount} onClick={() => setPage((value) => Math.min(pageCount, value + 1))} className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 disabled:opacity-40">›</button>
              </div>
            </div>
            {visibleItems.length === 0 ? (
              <p className="mt-5 rounded-lg bg-slate-50 p-4 text-sm text-slate-500">No data available yet.</p>
            ) : (
              <>
                <div className="mt-4 hidden overflow-x-auto lg:block">
                  <table className="w-full min-w-[720px] text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                      <tr><th className="py-3 pr-3">Product</th><th className="px-3 py-3">Category</th><th className="px-3 py-3">Condition</th><th className="px-3 py-3">Price</th><th className="px-3 py-3">Photos</th><th className="px-3 py-3">Status</th><th className="px-3 py-3 text-right">Actions</th></tr>
                    </thead>
                    <tbody>
                      {visibleItems.map((product) => (
                        <tr key={product.id} className="border-b border-slate-100 last:border-0">
                          <td className="py-3 pr-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <ProductPhoto src={product.images?.[0] || product.image || product.imageUrl} alt="" className="h-10 w-10 rounded-md border border-slate-200" />
                              <span className="block truncate font-semibold">{product.name || "Data not available yet."}</span>
                            </div>
                          </td>
                          <td className="px-3 py-3 text-slate-600">{categories.find((item) => item.slug === product.category)?.title || product.category || "—"}</td>
                          <td className="px-3 py-3 text-slate-600">{product.condition || "—"}</td>
                          <td className="px-3 py-3 font-semibold tabular-nums">{formatNaira(product.price)}</td>
                          <td className="px-3 py-3 text-slate-600">{Math.min(4, product.images?.length || (product.image ? 1 : 0))} / 4</td>
                          <td className="px-3 py-3"><ProductStatus isActive={product.isActive} /></td>
                          <td className="px-3 py-3">
                            <div className="flex justify-end gap-1">
                              <button type="button" onClick={() => navigate(`/admin/products/${encodeURIComponent(product.id)}/edit`)} className="min-h-8 rounded-md px-2 text-xs font-semibold text-blue-700 hover:bg-blue-50">Edit</button>
                              <button type="button" disabled={!product.isActive && !canPublishProduct(product)} title={!product.isActive && !canPublishProduct(product) ? "Complete required fields and add 1–4 photos before activating." : undefined} onClick={() => toggleProduct(product)} className="min-h-8 rounded-md px-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40">{product.isActive ? "Deactivate" : "Activate"}</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-3 divide-y divide-slate-100 lg:hidden">
                  {visibleItems.map((product) => (
                    <article key={product.id} className="flex min-w-0 gap-3 py-3">
                      <ProductPhoto src={product.images?.[0] || product.image || product.imageUrl} alt="" className="h-14 w-14 shrink-0 rounded-md border border-slate-200" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2"><p className="break-words text-sm font-semibold">{product.name || "Data not available yet."}</p><ProductStatus isActive={product.isActive} /></div>
                        <p className="mt-1 truncate text-xs text-slate-500">{categories.find((item) => item.slug === product.category)?.title || product.category || "—"} · {product.condition || "—"} · {formatNaira(product.price)}</p>
                        <div className="mt-2 flex flex-wrap gap-3">
                          <button type="button" onClick={() => navigate(`/admin/products/${encodeURIComponent(product.id)}/edit`)} className="text-xs font-semibold text-blue-700">Edit</button>
                          <button type="button" disabled={!product.isActive && !canPublishProduct(product)} title={!product.isActive && !canPublishProduct(product) ? "Complete required fields and add 1–4 photos before activating." : undefined} onClick={() => toggleProduct(product)} className="text-xs font-semibold text-slate-600 disabled:cursor-not-allowed disabled:opacity-40">{product.isActive ? "Deactivate" : "Activate"}</button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
          </section>
        </>
      ) : (
        <section className={`${CARD} space-y-4`}>
          <div>
            <h2 className="text-lg font-bold">Bulk Upload CSV</h2>
            <p className="mt-1 text-sm text-slate-500">Import product details and up to four image paths per row.</p>
          </div>
          <div
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => { event.preventDefault(); handleCsvFile(event.dataTransfer.files?.[0]) }}
            className="flex min-h-36 flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 p-5 text-center"
          >
            <FiUpload aria-hidden className="text-xl text-slate-500" />
            <p className="mt-2 text-sm font-semibold">Drop a .csv file or browse</p>
            <p className="mt-1 text-xs text-slate-500">Use the downloaded template. Leave Images blank and add photos in the product editor after importing.</p>
            <input ref={csvRef} type="file" accept=".csv,text/csv" className="sr-only" aria-label="Choose CSV file" onChange={(event) => { handleCsvFile(event.target.files?.[0]); event.target.value = "" }} />
            <button type="button" onClick={() => csvRef.current?.click()} className="mt-3 min-h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">Browse CSV</button>
          </div>
          {csvError && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{csvError}</p>}
          {csvMessage && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{csvMessage}</p>}
          {csvRows.length > 0 && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-slate-600">{csvRows.filter((row) => row.errors.length === 0).length} valid · {csvRows.filter((row) => row.errors.length > 0).length} errors</p>
                <button type="button" disabled={busy || !csvRows.some((row) => row.errors.length === 0)} onClick={importValidRows} className="min-h-10 rounded-lg bg-[#1456F0] px-4 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50">{busy ? "Importing…" : "Import Valid Rows"}</button>
              </div>
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr><th className="px-3 py-2.5">Row</th><th className="px-3 py-2.5">Product</th><th className="px-3 py-2.5">Category</th><th className="px-3 py-2.5">Condition</th><th className="px-3 py-2.5">Photos</th><th className="px-3 py-2.5">Validation</th></tr>
                  </thead>
                  <tbody>
                    {csvRows.map((row) => (
                      <tr key={`${row.rowNumber}-${row.name}`} className="border-t border-slate-100">
                        <td className="px-3 py-3 tabular-nums text-slate-500">{row.rowNumber}</td>
                        <td className="px-3 py-3 font-medium">{row.name}</td>
                        <td className="px-3 py-3">{row.category}</td>
                        <td className="px-3 py-3">{row.condition}</td>
                        <td className="px-3 py-3">{row.imageCount} / 4</td>
                        <td className={`max-w-[280px] px-3 py-3 text-xs ${row.errors.length ? "text-rose-600" : "text-emerald-700"}`}>{row.errors.join(" ") || "Ready to import"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <details className="text-xs text-slate-500">
                <summary className="cursor-pointer font-semibold">CSV headers</summary>
                <p className="mt-2 break-words leading-relaxed">{CSV_HEADERS.join(",")}</p>
              </details>
            </>
          )}
        </section>
      )}
    </div>
  )
}
