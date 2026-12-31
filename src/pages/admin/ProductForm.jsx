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
  createProduct,
  replaceProduct,
  saveProduct,
  setProductStatus,
  uploadImage,
  validateProductImages,
} from "../../utils/admin/api.js"
import { formatNaira } from "../../utils/admin/constants.js"
import { getCategoryLabel, getProductCondition, getProductPrice } from "../../utils/admin/productDisplay.js"
import { sortProductsNewestFirst } from "../../utils/admin/productSorting.js"
import { CSV_HEADERS, createCsvTemplate, parseCsv } from "../../utils/admin/csv.js"
import { productMatchesSearch } from "../../utils/admin/search.js"
import { createUniqueKeys } from "../../utils/uniqueKeys.js"

const INPUT = "mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
const CARD = "rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
const PAGE_SIZE = 5

function emptyForm() {
  return {
    name: "",
    brandId: "",
    categoryId: "",
    variants: [{ sku: "", price: "", attributes: [] }],
    price: "",
    specs: [],
    description: "",
    images: [],
    isActive: true,
  }
}

function formFromProduct(product, categories) {
  const images = Array.isArray(product.images)
    ? product.images.map((image) => typeof image === "string"
      ? image
      : image.url || image.secureUrl || image.secure_url || image.imageUrl || "")
      .filter(Boolean).slice(0, 4)
    : [product.image || product.imageUrl].filter((image) => typeof image === "string" && image).slice(0, 4)
  const productCategory = product.category && typeof product.category === "object"
    ? product.category
    : null
  const productCategories = Array.isArray(product.categories) ? product.categories : []
  const categoryIdentifiers = [
    product.categoryId,
    Array.isArray(product.categoryIds) ? product.categoryIds[0] : null,
    productCategory,
    productCategories[0],
    product.category,
  ].map((value) => {
    const identifier = value && typeof value === "object"
      ? value.categoryId ?? value.id ?? value._id ?? value.backendId
      : value
    return identifier == null ? "" : String(identifier).trim()
  }).filter(Boolean)
  const categorySlug = productCategory?.slug
    || (typeof product.category === "string" ? product.category : "")
  const selectedCategory = categories.find((category) =>
    categoryIdentifiers.includes(String(category.backendId))
    || categoryIdentifiers.includes(category.slug)
    || (categorySlug && category.slug === categorySlug))
  const variants = Array.isArray(product.variants) && product.variants.length
    ? product.variants.map((variant) => ({
      sku: String(variant.sku || ""),
      price: variant.price == null ? "" : String(variant.price),
      attributes: Array.isArray(variant.attributes) ? variant.attributes.map((attribute) => ({
        attributeId: String(attribute.attributeId ?? attribute.id ?? ""),
        optionId: attribute.optionId == null ? "" : String(attribute.optionId),
        customValue: String(attribute.customValue || ""),
      })) : [],
    }))
    : [{ sku: "", price: product.price == null ? "" : String(product.price), attributes: [] }]
  const productBrand = product.brand && typeof product.brand === "object" ? product.brand : null

  return {
    name: product.name || "",
    brandId: String(product.brandId ?? productBrand?.brandId ?? productBrand?.id ?? ""),
    categoryId: selectedCategory?.backendId == null ? "" : String(selectedCategory.backendId),
    variants,
    price: variants[0]?.price || "",
    specs: [],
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
  if (category && !category.backendId) errors.push("The selected category has no backend ID.")
  if (!condition) errors.push("Choose a condition.")
  if (priceValue && (!Number.isFinite(price) || price < 0)) errors.push("Price must be a non-negative number.")
  if (images.length > 4) errors.push("Add no more than 4 images.")
  if (images.length) errors.push("CSV image URLs cannot be registered. Leave Images blank and add photos in the product editor.")
  if (isActive && !images.length) errors.push("Import without images as inactive, then add photos before activating.")
  if (isActive === null) errors.push('isActive must be "true" or "false".')

  return {
    rowNumber,
    name,
    categoryId: category?.backendId || "",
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
  return Boolean(product.name?.trim() && (product.categoryIds?.length || product.category) && images >= 1 && images <= 4)
}

function isActiveCategory(category) {
  return String(category.isActive ?? category.active ?? "").toLowerCase() === "true"
    || String(category.status || "").toUpperCase() === "ACTIVE"
}

function toPositiveInteger(value) {
  const id = Number(value)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

function attributeOptions(attribute) {
  const options = attribute.options || attribute.attributeOptions || attribute.values || []
  return Array.isArray(options) ? options : []
}

async function prepareProductImage(file) {
  if (file.size > 3 * 1024 * 1024) throw new Error(`"${file.name}" exceeds the 3 MB image limit.`)
  if (typeof createImageBitmap !== "function") {
    throw new Error("Image dimension validation is not supported in this browser.")
  }
  const bitmap = await createImageBitmap(file)
  const { width, height } = bitmap
  if (width > 1600 || height > 1600) {
    bitmap.close()
    throw new Error(`"${file.name}" exceeds 1600 × 1600 pixels.`)
  }
  if (file.size <= 200 * 1024 || !["image/jpeg", "image/webp"].includes(file.type)) {
    bitmap.close()
    return file
  }

  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext("2d")
  if (!context) {
    bitmap.close()
    return file
  }
  context.drawImage(bitmap, 0, 0)
  bitmap.close()
  const compressed = await new Promise((resolve) => canvas.toBlob(resolve, file.type, 0.95))
  if (!compressed || compressed.type !== file.type || compressed.size >= file.size || compressed.size > 200 * 1024) return file
  return new File([compressed], file.name, { type: file.type, lastModified: file.lastModified })
}

export default function ProductForm({ productId, onDone }) {
  const navigate = useNavigate()
  const outletContext = useOutletContext() || {}
  const searchQuery = outletContext.searchQuery || ""
  const fileRef = useRef(null)
  const csvRef = useRef(null)
  const uploadToastTimerRef = useRef(null)
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [brands, setBrands] = useState([])
  const [attributes, setAttributes] = useState([])
  const [pendingImages, setPendingImages] = useState([])
  const [imageUploadStatuses, setImageUploadStatuses] = useState({})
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
  const [uploadToastVisible, setUploadToastVisible] = useState(false)
  const [selectedImage, setSelectedImage] = useState(0)
  const [csvRows, setCsvRows] = useState([])
  const [csvError, setCsvError] = useState("")
  const [csvMessage, setCsvMessage] = useState("")
  const [page, setPage] = useState(1)
  const [createdProductId, setCreatedProductId] = useState("")
  const [createdVariantId, setCreatedVariantId] = useState("")
  const editing = Boolean(productId)

  useEffect(() => () => {
    pendingImagesRef.current.forEach((image) => URL.revokeObjectURL(image.previewUrl))
    if (uploadToastTimerRef.current !== null) clearTimeout(uploadToastTimerRef.current)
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
      .then(([products, availableCategories, availableBrands, availableAttributes, fetchedProduct]) => {
        if (!active) return
        setItems(products)
        setCategories(availableCategories)
        setBrands(availableBrands)
        setAttributes(availableAttributes)
        if (productId) {
          const product = fetchedProduct || products.find((item) => item.id === productId)
          if (product) {
            setForm(formFromProduct(product, availableCategories))
          }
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

  const filteredItems = useMemo(() => sortProductsNewestFirst(items)
    .filter((product) => productMatchesSearch(product, searchQuery)), [items, searchQuery])
  const pageCount = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const visibleItems = filteredItems.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
  const activeCount = items.filter((product) => product.isActive).length
  const inactiveCount = items.filter((product) => !product.isActive).length
  const categoryCount = categories.length
  const activeCategories = categories.filter(isActiveCategory)
  const brandOptions = brands.filter((brand) => toPositiveInteger(brand.backendId))
  const brandKeys = createUniqueKeys(brandOptions, (brand) => brand.backendId || brand.key, "product-form-brand")
  const categoryOptions = activeCategories.filter((category, index, availableCategories) => {
    const categoryId = String(category.backendId || "").trim()
    return Boolean(toPositiveInteger(categoryId))
      && availableCategories.findIndex((candidate) => String(candidate.backendId || "").trim() === categoryId) === index
  })
  const categoryMap = useMemo(() => {
    const map = new Map()
    categories.forEach((category) => {
      const id = category.backendId || category.id
      if (id != null) map.set(String(id), category)
      if (category.slug) map.set(String(category.slug), category)
    })
    return map
  }, [categories])
  const categoryKeys = createUniqueKeys(categoryOptions, (category) => category.backendId || category.key, "product-form-category")
  const attributeOptionsList = attributes.filter((attribute) => toPositiveInteger(attribute.backendId))
  const attributeKeys = createUniqueKeys(attributeOptionsList, (attribute) => attribute.backendId || attribute.key, "product-form-attribute")
  const visibleItemKeys = createUniqueKeys(visibleItems, (product) => (
    product.backendId || product.productId || product.id || product._id || product.key
  ), "product-form-item")
  const csvRowKeys = createUniqueKeys(csvRows, (row) => row.rowNumber, "product-form-csv-row")
  const selectedPhoto = form.images[selectedImage] || ""
  const priceError = form.variants.some((variant) =>
    variant.price.trim() === "" || !Number.isFinite(Number(variant.price)) || Number(variant.price) < 0)
  const publishReady = Boolean(
    form.images.length >= 1
    && form.images.length <= 4
    && form.name.trim().length <= 150
    && brands.some((brand) => toPositiveInteger(brand.backendId) === toPositiveInteger(form.brandId))
    && activeCategories.some((category) => String(category.backendId) === form.categoryId)
    && form.variants.length > 0
    && form.variants.every((variant) => variant.sku.trim() && variant.sku.trim().length <= 100 && variant.price !== "")
    && !priceError,
  )

  function updateField(key, value) {
    if (createdProductId) return
    setForm((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: "" }))
    setSuccess("")
  }

  function updateVariant(index, key, value) {
    if (createdProductId) return
    setForm((current) => {
      const variants = current.variants.map((variant, variantIndex) =>
        variantIndex === index ? { ...variant, [key]: value } : variant)
      return { ...current, variants, ...(index === 0 && key === "price" ? { price: value } : {}) }
    })
    setErrors((current) => ({ ...current, variants: "" }))
    setSuccess("")
  }

  function updateVariantAttribute(variantIndex, attributeIndex, key, value) {
    if (createdProductId) return
    setForm((current) => ({
      ...current,
      variants: current.variants.map((variant, index) => index !== variantIndex ? variant : ({
        ...variant,
        attributes: variant.attributes.map((attribute, rowIndex) => rowIndex !== attributeIndex
          ? attribute
          : {
            ...attribute,
            [key]: value,
            ...(key === "optionId" ? { customValue: "" } : {}),
            ...(key === "customValue" && attribute.optionId !== "__custom__" ? { optionId: "" } : {}),
            ...(key === "attributeId" ? { optionId: "", customValue: "" } : {}),
          }),
      })),
    }))
    setErrors((current) => ({ ...current, variants: "" }))
  }

  async function handleImageFiles(fileList) {
    const files = Array.from(fileList || [])
    if (!files.length) return
    if (createdProductId) return
    setImageError("")
    setSuccess("")
    const slots = Math.max(0, 4 - form.images.length)
    if (files.length > slots) setImageError("Maximum 4 images allowed per product.")
    if (slots === 0) return

    const accepted = files.slice(0, slots)
    const empty = accepted.find((file) => !file.size)
    if (empty) {
      setImageError(`"${empty.name}" is empty.`)
      return
    }
    const invalid = accepted.find((file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type))
    if (invalid) {
      setImageError(`"${invalid.name}" is not a JPG, PNG, or WEBP image.`)
      return
    }

    setUploading(true)
    try {
      const prepared = await Promise.all(accepted.map(async (file) => {
        const preparedFile = await prepareProductImage(file)
        return { file: preparedFile, previewUrl: URL.createObjectURL(preparedFile) }
      }))
      setPendingImages((current) => [...current, ...prepared])
      setImageUploadStatuses((current) => ({
        ...current,
        ...Object.fromEntries(prepared.map(({ previewUrl }) => [previewUrl, { status: "Waiting" }])),
      }))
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
    if (createdProductId) return
    const image = form.images[index]
    const pending = pendingImages.find((item) => item.previewUrl === image)
    if (pending) {
      URL.revokeObjectURL(pending.previewUrl)
      setPendingImages((current) => current.filter((item) => item !== pending))
    }
    setImageUploadStatuses((current) => {
      const next = { ...current }
      delete next[image]
      return next
    })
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
    if (createdProductId) return
    setForm((current) => ({
      ...current,
      images: [current.images[index], ...current.images.filter((_, imageIndex) => imageIndex !== index)],
    }))
    setSelectedImage(0)
  }

  async function uploadExtraImage(pending, sortOrder, targetProductId, targetVariantId) {
    setImageUploadStatuses((current) => ({
      ...current,
      [pending.previewUrl]: { status: "Uploading..." },
    }))
    try {
      await uploadImage(targetProductId, pending.file, {
        altText: form.name.trim(),
        isPrimary: false,
        sortOrder,
        variantId: targetVariantId || undefined,
      })
      setImageUploadStatuses((current) => ({
        ...current,
        [pending.previewUrl]: { status: "Uploaded" },
      }))
      return true
    } catch (error) {
      setImageUploadStatuses((current) => ({
        ...current,
        [pending.previewUrl]: {
          status: "Failed - Retry",
          error: error.message || "Image upload failed.",
        },
      }))
      return false
    }
  }

  async function retryExtraImage(index) {
    const previewUrl = form.images[index]
    const pending = pendingImages.find((image) => image.previewUrl === previewUrl)
    if (!pending || index === 0 || !createdProductId || busy) return
    await uploadExtraImage(pending, index, createdProductId, createdVariantId)
  }

  function startNewProduct() {
    pendingImages.forEach((image) => URL.revokeObjectURL(image.previewUrl))
    setPendingImages([])
    setImageUploadStatuses({})
    setCreatedProductId("")
    setCreatedVariantId("")
    setForm(emptyForm())
    setErrors({})
    setImageError("")
    setPageError("")
    setSuccess("")
    setSelectedImage(0)
  }

  function showProductUploadedToast() {
    if (uploadToastTimerRef.current !== null) clearTimeout(uploadToastTimerRef.current)
    setUploadToastVisible(true)
    uploadToastTimerRef.current = setTimeout(() => {
      setUploadToastVisible(false)
      uploadToastTimerRef.current = null
    }, 3500)
  }

  function dismissProductUploadedToast() {
    if (uploadToastTimerRef.current !== null) {
      clearTimeout(uploadToastTimerRef.current)
      uploadToastTimerRef.current = null
    }
    setUploadToastVisible(false)
  }

  function resetAfterSuccessfulCreate(partialFailureNotice) {
    const queuedImages = pendingImagesRef.current
    pendingImagesRef.current = []
    queuedImages.forEach((image) => URL.revokeObjectURL(image.previewUrl))
    setPendingImages([])
    setImageUploadStatuses({})
    setCreatedProductId("")
    setCreatedVariantId("")
    setForm(emptyForm())
    setErrors({})
    setImageError("")
    setPageError("")
    setSuccess(partialFailureNotice)
    setSelectedImage(0)
    setPage(1)
    if (fileRef.current) fileRef.current.value = ""
  }

  function validateProduct(isActive) {
    const nextErrors = {}
    const name = form.name.trim()
    if (!name) nextErrors.name = "Product name is required."
    else if (name.length > 150) nextErrors.name = "Product name must be 150 characters or fewer."
    if (!brands.some((brand) => toPositiveInteger(brand.backendId) === toPositiveInteger(form.brandId))) {
      nextErrors.brandId = "Choose a brand."
    }
    const selectedCategoryId = toPositiveInteger(form.categoryId)
    if (selectedCategoryId == null
      || !activeCategories.some((category) => toPositiveInteger(category.backendId) === selectedCategoryId)) {
      nextErrors.categoryId = "Choose an active category."
    }
    if (!form.variants.length) nextErrors.variants = "Add at least one variant."
    const skuValues = form.variants.map((variant) => variant.sku.trim().toLocaleLowerCase())
    if (form.variants.some((variant) => !variant.sku.trim())) nextErrors.variants = "SKU is required for every variant."
    else if (form.variants.some((variant) => variant.sku.trim().length > 100)) nextErrors.variants = "SKU must be 100 characters or fewer."
    else if (new Set(skuValues).size !== skuValues.length) nextErrors.variants = "Variant SKUs must be unique."
    else if (form.variants.some((variant) => {
      const value = variant.price.trim()
      return value === "" || !Number.isFinite(Number(value)) || Number(value) < 0
    })) nextErrors.variants = "Enter a finite, non-negative price for every variant."
    else if (form.variants.some((variant) => {
      const attributeIds = variant.attributes
        .map((attribute) => toPositiveInteger(attribute.attributeId))
        .filter((id) => id != null)
      return new Set(attributeIds).size !== attributeIds.length
    })) nextErrors.variants = "Choose each attribute only once per variant."
    else if (form.variants.some((variant) => variant.attributes.some((attribute) => {
        const selectedAttribute = attributes.find((available) => toPositiveInteger(available.backendId) === toPositiveInteger(attribute.attributeId))
        const optionId = attribute.optionId === "__custom__" ? "" : attribute.optionId
        const hasOption = Boolean(optionId)
        const customValue = attribute.customValue.trim()
        const customSelected = attribute.optionId === "__custom__" || customValue !== ""
        if (!selectedAttribute || (hasOption && customSelected) || (!hasOption && !customSelected)) return true
        if (customSelected && (!customValue || customValue.length > 100)) return true
        if (hasOption && !attributeOptions(selectedAttribute).some((option) =>
          toPositiveInteger(option.optionId ?? option.id ?? option._id) === toPositiveInteger(optionId))) return true
        return false
      }))) nextErrors.variants = "Complete each attribute row using an option or a custom value (up to 100 characters)."
    const existingSkus = items
      .filter((product) => String(product.backendId || product.id) !== String(productId || ""))
      .flatMap((product) => Array.isArray(product.variants) ? product.variants : [])
      .map((variant) => String(variant.sku || "").trim().toLocaleLowerCase())
    if (skuValues.some((sku) => sku && existingSkus.includes(sku))) {
      nextErrors.variants = "SKU must be unique across products."
    }
    if (!editing) {
      try {
        validateProductImages(pendingImages.map((image) => image.file))
        if (pendingImages.length !== form.images.length) {
          nextErrors.images = "Every product image must be ready to upload."
        }
      } catch (error) {
        nextErrors.images = error.message
      }
    } else if (isActive && (form.images.length < 1 || form.images.length > 4)) {
      nextErrors.images = "Add between 1 and 4 product images before activating."
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  async function submitProduct(isActive) {
    setPageError("")
    setSuccess("")
    if (isActive && !form.isActive) return
    if (!editing && createdProductId) return
    if (!validateProduct(isActive)) return

    const preparedImages = form.images.slice(0, 4)
    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      brandId: toPositiveInteger(form.brandId),
      categoryIds: [toPositiveInteger(form.categoryId)],
      variants: form.variants.map((variant) => ({
        sku: variant.sku.trim(),
        price: Number(variant.price),
        attributes: variant.attributes.filter((attribute) => attribute.attributeId).map((attribute) => ({
          attributeId: toPositiveInteger(attribute.attributeId),
          ...(attribute.optionId && attribute.optionId !== "__custom__"
            ? { optionId: toPositiveInteger(attribute.optionId) }
            : { customValue: attribute.customValue.trim() }),
        })),
      })),
    }

    setBusy(true)
    let imageUploadsSucceeded = true
    let productCreated = false
    let partialFailureNotice = ""
    let followUpError = ""
    try {
      if (editing) {
        const saved = await replaceProduct(productId, payload)
        const savedId = saved.backendId || saved.id
        for (const [index, image] of preparedImages.entries()) {
          const pending = pendingImages.find((item) => item.previewUrl === image)
          if (!pending) continue
          const uploadedUrl = await uploadImage(savedId, pending.file, {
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
        await setProductStatus(savedId, Boolean(isActive && form.isActive))
        setItems(await getProducts())
        setSuccess(isActive ? "Product activated." : "Product saved as inactive.")
        onDone?.()
        return
      }

      const primaryPreview = preparedImages[0]
      const primaryImage = pendingImages.find((pending) => pending.previewUrl === primaryPreview)
      if (!primaryImage) throw new Error("Choose a primary image before creating the product.")
      setImageUploadStatuses((current) => ({
        ...current,
        [primaryPreview]: { status: "Uploading..." },
      }))
      let created
      try {
        created = await createProduct(payload, primaryImage.file)
      } catch (error) {
        setImageUploadStatuses((current) => ({
          ...current,
          [primaryPreview]: { status: "Failed - Retry", error: error.message || "Primary image upload failed." },
        }))
        throw error
      }
      const savedId = created.productId || created.backendId || created.id
      if (savedId == null || String(savedId).trim() === "") {
        throw new Error("The product response did not include an id.")
      }
      productCreated = true
      showProductUploadedToast()
      const createdId = String(savedId)
      const uploadedProduct = {
        ...created,
        id: createdId,
        backendId: createdId,
        isActive: Boolean(isActive && form.isActive),
      }
      setItems((current) => sortProductsNewestFirst([
        ...current.filter((product) =>
          String(product.backendId || product.productId || product.id || product._id) !== createdId),
        uploadedProduct,
      ]))
      setPage(1)
      const variantId = created.variantId
        || created.variants?.[0]?.variantId
        || created.variants?.[0]?.id
        || created.variants?.[0]?._id
      setCreatedProductId(String(savedId))
      setCreatedVariantId(variantId ?? "")
      setImageUploadStatuses((current) => ({
        ...current,
        [primaryPreview]: { status: "Primary uploaded" },
      }))

      for (let index = 1; index < preparedImages.length; index += 1) {
        const pending = pendingImages.find((image) => image.previewUrl === preparedImages[index])
        if (!pending || !(await uploadExtraImage(pending, index, savedId, variantId))) {
          imageUploadsSucceeded = false
        }
      }

      if (!imageUploadsSucceeded) {
        partialFailureNotice = "Product created, but some extra images could not be uploaded. Review the product in the catalog before retrying."
      }
      await setProductStatus(savedId, Boolean(isActive && form.isActive))
      const refreshedProducts = await getProducts()
      const alreadyListed = refreshedProducts.some((product) =>
        String(product.backendId || product.productId || product.id || product._id) === createdId)
      setItems(sortProductsNewestFirst(alreadyListed
        ? refreshedProducts
        : [...refreshedProducts, uploadedProduct]))
      setPage(1)
      if (imageUploadsSucceeded) setSuccess("")
    } catch (error) {
      const message = error.message || "Could not save this product."
      if (productCreated) followUpError = message
      else setPageError(message)
    } finally {
      if (productCreated) {
        resetAfterSuccessfulCreate(partialFailureNotice)
        if (followUpError) {
          setPageError(`Product was created, but follow-up processing failed: ${followUpError}`)
        }
      }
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
      setPageError("Complete the product name, brand, categories, and variants, and add 1–4 photos before activating.")
      return
    }
    try {
      await setProductStatus(product.backendId, !product.isActive)
      setItems(await getProducts())
    } catch (error) {
      setPageError(error.message || "Could not update product status.")
    }
  }

  if (loading) return <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">Loading catalog…</p>
  console.log("[AdminProductForm CatalogList]", visibleItems)

  return (
    <div className="space-y-5">
      {uploadToastVisible && (
        <div role="status" aria-live="polite" className="fixed right-4 top-4 z-50 flex items-center gap-4 rounded-lg bg-emerald-700 px-4 py-3 text-sm font-semibold text-white shadow-lg">
          <span>Product uploaded</span>
          <button type="button" aria-label="Close notification" onClick={dismissProductUploadedToast} className="grid h-6 w-6 place-items-center rounded hover:bg-white/15">
            <FiX aria-hidden />
          </button>
        </div>
      )}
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
                    <p className="text-sm font-semibold">Product Images <span className="text-rose-600">*</span></p>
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
                          ? <span className="absolute bottom-2 left-2 rounded-md bg-[#1456F0] px-2 py-1 text-[10px] font-bold text-white">Primary</span>
                          : <button type="button" disabled={Boolean(createdProductId)} onClick={() => setCover(index)} className="absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-white/95 px-2 py-1 text-[10px] font-semibold text-slate-700 shadow-sm hover:text-[#1456F0] disabled:opacity-50">Set Primary</button>}
                        <button type="button" disabled={Boolean(createdProductId)} onClick={() => removeImage(index)} aria-label={`Remove product photo ${index + 1}`} className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full border border-slate-200 bg-white/95 text-slate-600 shadow-sm hover:text-rose-600 disabled:opacity-50">
                          <FiX aria-hidden />
                        </button>
                      </div>
                    ))}
                    {form.images.length < 4 && (
                      <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        disabled={uploading || busy || Boolean(createdProductId)}
                        className="flex aspect-square flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-2 text-center transition hover:border-blue-400 hover:bg-blue-50/40 disabled:opacity-60"
                      >
                        <FiUpload aria-hidden className="text-lg text-slate-500" />
                        <span className="mt-2 text-xs font-semibold text-slate-700">{uploading ? "Preparing…" : "+ Add photo"}</span>
                        <span className="mt-1 text-[10px] text-slate-500">{4 - form.images.length} slot{4 - form.images.length === 1 ? "" : "s"} left (max 4)</span>
                      </button>
                    )}
                  </div>
                  {!editing && form.images.length > 0 && (
                    <ul className="mt-3 space-y-2" aria-label="Image upload status">
                      {form.images.map((image, index) => {
                        const uploadStatus = imageUploadStatuses[image] || { status: "Waiting" }
                        return (
                          <li key={`${image.slice(0, 40)}-status-${index}`} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs">
                            <span className="font-medium text-slate-700">
                              {index === 0 ? "Primary (required for /with-image)" : "Extra image (uploaded after create)"}
                            </span>
                            <span className={uploadStatus.status === "Failed - Retry" ? "font-semibold text-rose-600" : "text-slate-500"}>
                              {uploadStatus.status}
                            </span>
                            {uploadStatus.error && <span role="alert" className="w-full text-rose-600">{uploadStatus.error}</span>}
                            {uploadStatus.status === "Failed - Retry" && index > 0 && createdProductId && (
                              <button type="button" disabled={busy} onClick={() => retryExtraImage(index)} className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-semibold text-blue-700 disabled:opacity-50">Retry</button>
                            )}
                          </li>
                        )
                      })}
                    </ul>
                  )}
                  <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy || Boolean(createdProductId)} className="sr-only" aria-label="Add product images" onChange={(event) => { handleImageFiles(event.target.files); event.target.value = "" }} />
                  <p className="mt-2 text-xs text-slate-500">First image is Primary (required for /with-image); remaining images upload after create · JPG, PNG, or WEBP · Up to 4 images · Max 3 MB and 1600 × 1600 each</p>
                  {imageError && <p role="alert" className="mt-1 text-xs font-medium text-rose-600">{imageError}</p>}
                  {errors.images && <p role="alert" className="mt-1 text-xs font-medium text-rose-600">{errors.images}</p>}
                </section>

                {createdProductId && (
                  <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-3 text-sm text-emerald-800">
                    <span>Product created (ID: {createdProductId}). Extra-image failures can be retried above.</span>
                    <button type="button" onClick={startNewProduct} className="rounded-md border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold">Create another product</button>
                  </div>
                )}

                <div>
                  <label htmlFor="admin-name" className="text-sm font-semibold">Product Name <span className="text-rose-600">*</span></label>
                  <input id="admin-name" required maxLength={150} value={form.name} onChange={(event) => updateField("name", event.target.value)} placeholder="Enter product name" className={INPUT} />
                  {errors.name && <p role="alert" className="mt-1 text-xs text-rose-600">{errors.name}</p>}
                  {form.name.trim() && <p className="mt-1 text-xs text-slate-500">Slug: {uniqueSlug(form.name, items, productId)}</p>}
                </div>

                <div>
                  <label htmlFor="admin-brand" className="text-sm font-semibold">Brand <span className="text-rose-600">*</span></label>
                  <select id="admin-brand" required value={form.brandId} onChange={(event) => updateField("brandId", event.target.value)} className={INPUT}>
                    <option value="">Select brand...</option>
                    {brandOptions.map((brand, index) => (
                      <option key={brandKeys[index]} value={brand.backendId}>{brand.name || brand.title}</option>
                    ))}
                  </select>
                  {!brands.length && <p className="mt-1 text-xs text-slate-500">No brands are available.</p>}
                  {errors.brandId && <p role="alert" className="mt-1 text-xs text-rose-600">{errors.brandId}</p>}
                </div>

                <div>
                  <label htmlFor="admin-category" className="text-sm font-semibold">Category <span className="text-rose-600">*</span></label>
                  <select id="admin-category" aria-required="true" aria-invalid={Boolean(errors.categoryId)} value={form.categoryId} onChange={(event) => updateField("categoryId", event.target.value)} className={INPUT}>
                    <option value="">Select a category</option>
                    {categoryOptions.map((category, index) => (
                      <option key={categoryKeys[index]} value={String(category.backendId)}>{category.name || category.title}</option>
                    ))}
                  </select>
                  {!categoryOptions.length && <p className="mt-1 text-xs text-slate-500">No active categories are available.</p>}
                  {errors.categoryId && <p role="alert" className="mt-1 text-xs text-rose-600">{errors.categoryId}</p>}
                </div>

                <section>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold">Initial Variants <span className="text-rose-600">*</span></h3>
                    <button type="button" onClick={() => setForm((current) => ({ ...current, variants: [...current.variants, { sku: "", price: "", attributes: [] }] }))} className="inline-flex min-h-8 items-center gap-1 rounded-full border border-dashed border-slate-300 px-3 text-xs font-semibold text-slate-600 hover:border-blue-400 hover:text-blue-700"><FiPlus aria-hidden />Add variant</button>
                  </div>
                  <div className="mt-3 space-y-3">
                    {form.variants.map((variant, variantIndex) => (
                      <fieldset key={`variant-${variantIndex}`} className="space-y-3 rounded-lg border border-slate-200 p-3">
                        <div className="flex items-center justify-between gap-3">
                          <legend className="text-xs font-semibold text-slate-600">Variant {variantIndex + 1}</legend>
                          {form.variants.length > 1 && <button type="button" onClick={() => setForm((current) => ({ ...current, variants: current.variants.filter((_, index) => index !== variantIndex), ...(variantIndex === 0 ? { price: current.variants[1]?.price || "" } : {}) }))} className="text-xs font-semibold text-rose-600">Remove</button>}
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label htmlFor={`variant-${variantIndex}-sku`} className="text-xs font-semibold">Item Code / Variant ID <span className="text-rose-600">*</span></label>
                            <input id={`variant-${variantIndex}-sku`} required maxLength={100} value={variant.sku} onChange={(event) => updateVariant(variantIndex, "sku", event.target.value)} placeholder="Enter unique item code" className={INPUT} />
                            <p className="mt-1 text-xs text-slate-500">A unique internal code for identifying this product variant.</p>
                          </div>
                          <div>
                            <label htmlFor={`variant-${variantIndex}-price`} className="text-xs font-semibold">Price <span className="text-rose-600">*</span></label>
                            <input id={`variant-${variantIndex}-price`} required type="number" min="0" step="any" value={variant.price} onChange={(event) => updateVariant(variantIndex, "price", event.target.value)} placeholder="0.00" className={INPUT} />
                          </div>
                        </div>
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-semibold">Attributes <span className="font-normal text-slate-500">(Optional)</span></p>
                            <button type="button" onClick={() => setForm((current) => ({ ...current, variants: current.variants.map((item, index) => index === variantIndex ? { ...item, attributes: [...item.attributes, { attributeId: "", optionId: "", customValue: "" }] } : item) }))} className="text-xs font-semibold text-blue-700">Add attribute</button>
                          </div>
                          {variant.attributes.map((attribute, attributeIndex) => {
                            const selectedAttribute = attributes.find((item) => String(item.backendId) === attribute.attributeId)
                            const options = attributeOptions(selectedAttribute || {}).filter((option) =>
                              toPositiveInteger(option.optionId ?? option.id ?? option._id))
                            const optionKeys = createUniqueKeys(options, (option) => (
                              option.optionId ?? option.id ?? option._id
                            ), `product-form-option-${variantIndex}-${attributeIndex}`)
                            return (
                              <div key={`variant-${variantIndex}-attribute-${attributeIndex}`} className="mt-2 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                                <select aria-label={`Variant ${variantIndex + 1} attribute`} value={attribute.attributeId} onChange={(event) => updateVariantAttribute(variantIndex, attributeIndex, "attributeId", event.target.value)} className={INPUT}>
                                  <option value="">Select attribute...</option>
                                  {attributeOptionsList.map((item, index) => <option key={attributeKeys[index]} value={item.backendId}>{item.name || item.title}</option>)}
                                </select>
                                {options.length > 0 && (
                                  <select aria-label={`Variant ${variantIndex + 1} attribute option`} value={attribute.optionId} onChange={(event) => updateVariantAttribute(variantIndex, attributeIndex, "optionId", event.target.value)} className={INPUT}>
                                    <option value="">Select option...</option>
                                    {options.map((option, optionIndex) => {
                                      const optionId = option.optionId ?? option.id ?? option._id
                                      return <option key={optionKeys[optionIndex]} value={optionId ?? ""}>{option.name || option.label || option.value}</option>
                                    })}
                                    <option value="__custom__">Custom value</option>
                                  </select>
                                )}
                                {(options.length === 0 || attribute.optionId === "__custom__") && (
                                  <input aria-label={`Variant ${variantIndex + 1} custom attribute value`} maxLength={100} value={attribute.customValue} onChange={(event) => updateVariantAttribute(variantIndex, attributeIndex, "customValue", event.target.value)} placeholder="Custom value (max 100 characters)" className={INPUT} />
                                )}
                                <button type="button" onClick={() => setForm((current) => ({ ...current, variants: current.variants.map((item, index) => index === variantIndex ? { ...item, attributes: item.attributes.filter((_, rowIndex) => rowIndex !== attributeIndex) } : item) }))} aria-label={`Remove variant ${variantIndex + 1} attribute`} className="min-h-10 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50">Remove</button>
                              </div>
                            )
                          })}
                        </div>
                      </fieldset>
                    ))}
                  </div>
                  {errors.variants && <p role="alert" className="mt-2 text-xs text-rose-600">{errors.variants}</p>}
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
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{categories.find((item) => item.id === form.category)?.title || "CATEGORY"}</p>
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
                <button type="button" disabled={!publishReady || !form.isActive || priceError || busy || uploading || Boolean(createdProductId)} onClick={() => submitProduct(true)} className="mt-4 min-h-11 w-full rounded-lg bg-[#1456F0] px-4 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400">
                  {createdProductId ? "Product Created" : busy ? "Saving…" : "Activate Product"}
                </button>
                <p className="mt-2 text-center text-xs text-slate-500">
                  {!publishReady ? "Fill all required (*) fields to activate" : !form.isActive ? "Turn on Active on Storefront to activate" : priceError ? "Enter a valid price to activate" : "Ready to activate"}
                </p>
                <button type="button" disabled={busy || uploading || Boolean(createdProductId)} onClick={() => submitProduct(false)} className="mt-3 min-h-11 w-full rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60">
                  {createdProductId ? "Product Created" : busy ? "Saving…" : "Save as Inactive"}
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
                      {visibleItems.map((product, index) => (
                        <tr key={visibleItemKeys[index]} className="border-b border-slate-100 last:border-0">
                          <td className="py-3 pr-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <ProductPhoto src={product.images?.[0] || product.image || product.imageUrl} alt="" className="h-10 w-10 rounded-md border border-slate-200" />
                              <span className="block truncate font-semibold">{product.name || "Data not available yet."}</span>
                            </div>
                          </td>
                          <td className="px-3 py-3 text-slate-600">{getCategoryLabel(product, categoryMap) || "—"}</td>
                          <td className="px-3 py-3 text-slate-600">{getProductCondition(product) || "—"}</td>
                          <td className="px-3 py-3 font-semibold tabular-nums">{getProductPrice(product)}</td>
                          <td className="px-3 py-3 text-slate-600">{Math.min(4, product.images?.length || (product.image ? 1 : 0))} / 4</td>
                          <td className="px-3 py-3"><ProductStatus isActive={product.isActive} /></td>
                          <td className="px-3 py-3">
                            <div className="flex justify-end gap-1">
                              <button type="button" disabled={!product.backendId || (!product.isActive && !canPublishProduct(product))} title={!product.backendId ? "This product has no backend ID." : !product.isActive && !canPublishProduct(product) ? "Complete required fields and add 1–4 photos before activating." : undefined} onClick={() => toggleProduct(product)} className="min-h-8 rounded-md px-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40">{product.isActive ? "Deactivate" : "Activate"}</button>
                              <button type="button" className="min-h-8 rounded-md px-2 text-xs font-semibold text-rose-600 hover:bg-rose-50">Delete</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-3 divide-y divide-slate-100 lg:hidden">
                  {visibleItems.map((product, index) => (
                    <article key={visibleItemKeys[index]} className="flex min-w-0 gap-3 py-3">
                      <ProductPhoto src={product.images?.[0] || product.image || product.imageUrl} alt="" className="h-14 w-14 shrink-0 rounded-md border border-slate-200" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2"><p className="break-words text-sm font-semibold">{product.name || "Data not available yet."}</p><ProductStatus isActive={product.isActive} /></div>
                        <p className="mt-1 truncate text-xs text-slate-500">{getCategoryLabel(product, categoryMap) || "—"} · {getProductCondition(product) || "—"} · {getProductPrice(product)}</p>
                        <div className="mt-2 flex flex-wrap gap-3">
                          <button type="button" disabled={!product.backendId || (!product.isActive && !canPublishProduct(product))} title={!product.backendId ? "This product has no backend ID." : !product.isActive && !canPublishProduct(product) ? "Complete required fields and add 1–4 photos before activating." : undefined} onClick={() => toggleProduct(product)} className="text-xs font-semibold text-slate-600 disabled:cursor-not-allowed disabled:opacity-40">{product.isActive ? "Deactivate" : "Activate"}</button>
                          <button type="button" className="text-xs font-semibold text-rose-600">Delete</button>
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
                    {csvRows.map((row, index) => (
                      <tr key={csvRowKeys[index]} className="border-t border-slate-100">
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
