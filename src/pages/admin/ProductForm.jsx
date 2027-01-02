import { useEffect, useMemo, useRef, useState } from "react"
import { useOutletContext } from "react-router-dom"
import {
  FiImage,
  FiPlus,
  FiUpload,
  FiX,
} from "react-icons/fi"
import ConfirmDeleteModal from "../../components/admin/ConfirmDeleteModal.jsx"
import ProductStatusConfirmModal from "../../components/admin/ProductStatusConfirmModal.jsx"
import {
  getAttributes,
  getBrands,
  getCategories,
  getProductIdentifier,
  getProducts,
  createProduct,
  deleteProduct,
  setProductStatus,
  authorizeProductImages,
  uploadAuthorizedProductImage,
  registerProductImage,
  validateProductImages,
  MAX_IMAGES_PER_PRODUCT,
  getAdminUserMessage,
  normalizeProductStatusResponse,
} from "../../utils/admin/api.js"
import { formatNaira } from "../../utils/admin/constants.js"
import { getCategoryLabel, getProductPrice } from "../../utils/admin/productDisplay.js"
import { sortProductsNewestFirst } from "../../utils/admin/productSorting.js"
import { productMatchesSearch } from "../../utils/admin/search.js"
import { createUniqueKeys } from "../../utils/uniqueKeys.js"
import { useCatalogStore } from "../../store/useCatalogStore.js"

const INPUT = "admin-product-field mt-1.5 min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 transition-colors hover:border-slate-500 focus:border-blue-600 focus:ring-2 focus:ring-blue-500/40"
const CARD = "rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
const PAGE_SIZE = 5
const MAX_IMAGES = MAX_IMAGES_PER_PRODUCT
const MAX_IMAGE_DIMENSION = 2000

async function getImageDimensions(file) {
  if (typeof createImageBitmap === "function") {
    const bitmap = await createImageBitmap(file)
    try {
      return { width: bitmap.width, height: bitmap.height }
    } finally {
      bitmap.close?.()
    }
  }

  const objectUrl = URL.createObjectURL(file)
  const image = new Image()
  try {
    return await new Promise((resolve, reject) => {
      image.onload = () => resolve({
        width: image.naturalWidth,
        height: image.naturalHeight,
      })
      image.onerror = reject
      image.src = objectUrl
    })
  } finally {
    image.onload = null
    image.onerror = null
    URL.revokeObjectURL(objectUrl)
  }
}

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
  const label = typeof isActive === "boolean" ? (isActive ? "Active" : "Inactive") : "Status unavailable"
  const styles = isActive === true
    ? "bg-emerald-50 text-emerald-700"
    : isActive === false
      ? "bg-slate-100 text-slate-600"
      : "bg-amber-50 text-amber-700"
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${styles}`}>{label}</span>
}

function isActiveCategory(category) {
  return String(category.isActive ?? category.active ?? "").toLowerCase() === "true"
    || String(category.status || "").toUpperCase() === "ACTIVE"
}

function toPositiveInteger(value) {
  const id = Number(value)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

function getErrorStatus(error) {
  return error?.status ?? error?.cause?.response?.status ?? null
}

function getUserFriendlyError(error, isPhotoUpload = false) {
  const status = getErrorStatus(error)
  if (isPhotoUpload && status === 422) return "Some photos couldn't be accepted. Please choose different photos."
  if (isPhotoUpload && ![401, 403, 404, 409].includes(status)) {
    return "Some photos couldn't be uploaded. Please retry."
  }
  return getAdminUserMessage(error)
}

function attributeOptions(attribute) {
  const options = attribute.options || attribute.attributeOptions || attribute.values || []
  return Array.isArray(options) ? options : []
}

export default function ProductForm() {
  const outletContext = useOutletContext() || {}
  const searchQuery = outletContext.searchQuery || ""
  const fileRef = useRef(null)
  const imageValidationRef = useRef(false)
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
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [pageError, setPageError] = useState("")
  const [imageError, setImageError] = useState("")
  const [validatingImages, setValidatingImages] = useState(false)
  const [busy, setBusy] = useState(false)
  const [success, setSuccess] = useState("")
  const [uploadToastVisible, setUploadToastVisible] = useState(false)
  const [uploadToastMessage, setUploadToastMessage] = useState("Product created")
  const [deletingIds, setDeletingIds] = useState(() => new Set())
  const deletingIdsRef = useRef(new Set())
  const [targetProduct, setTargetProduct] = useState(null)
  const [deleteError, setDeleteError] = useState("")
  const [statusTarget, setStatusTarget] = useState(null)
  const [statusError, setStatusError] = useState("")
  const [statusSubmitting, setStatusSubmitting] = useState(false)
  const statusSubmittingRef = useRef(false)
  const [selectedImage, setSelectedImage] = useState(0)
  const [page, setPage] = useState(1)
  const [createdProductId, setCreatedProductId] = useState("")
  const [createdIsActive, setCreatedIsActive] = useState(false)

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
    ])
    .then(([products, availableCategories, availableBrands, availableAttributes]) => {
        if (!active) return
        setItems(products)
        setCategories(availableCategories)
        setBrands(availableBrands)
        setAttributes(availableAttributes)
      })
      .catch((error) => {
        if (active) setPageError(getUserFriendlyError(error))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  const filteredItems = useMemo(() => sortProductsNewestFirst(items)
    .filter((product) => productMatchesSearch(product, searchQuery)), [items, searchQuery])
  const pageCount = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const visibleItems = filteredItems.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
  const activeCount = items.filter((product) => product.isActive === true).length
  const inactiveCount = items.filter((product) => product.isActive === false).length
  const unknownStatusCount = items.length - activeCount - inactiveCount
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
  useEffect(() => {
    const matchingCount = items.filter((product) => productMatchesSearch(product, searchQuery)).length
    const updatedPageCount = Math.max(1, Math.ceil(matchingCount / PAGE_SIZE))
    setPage((current) => Math.min(current, updatedPageCount))
  }, [items, searchQuery])
  const selectedPhoto = form.images[selectedImage] || ""
  const invalidImageCount = pendingImages.filter((image) => image.status === "invalid").length
  const hasInvalidImages = invalidImageCount > 0
  const priceError = form.variants.some((variant) =>
    variant.price.trim() === "" || !Number.isFinite(Number(variant.price)) || Number(variant.price) < 0)
  const publishReady = Boolean(
    form.images.length >= 1
    && form.images.length <= MAX_IMAGES
    && !hasInvalidImages
    && form.name.trim().length <= 150
    && brands.some((brand) => toPositiveInteger(brand.backendId) === toPositiveInteger(form.brandId))
    && activeCategories.some((category) => String(category.backendId) === form.categoryId)
    && form.variants.length > 0
    && form.variants.every((variant) => variant.sku.trim() && variant.sku.trim().length <= 100 && variant.price !== "")
    && !priceError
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
    if (createdProductId || imageValidationRef.current) return
    setImageError("")
    setSuccess("")
    const slots = Math.max(0, MAX_IMAGES - form.images.length)
    const selectionErrors = []
    if (files.length > slots) selectionErrors.push(`Maximum ${MAX_IMAGES} images allowed per product.`)
    if (slots === 0) {
      setImageError(selectionErrors.join(" "))
      return
    }

    const accepted = files.slice(0, slots)
    imageValidationRef.current = true
    setValidatingImages(true)
    try {
      const prepared = []
      try {
        for (const file of accepted) {
          const error = !file.size
            ? "This photo is empty. Please choose another image."
            : !["image/jpeg", "image/png", "image/webp"].includes(file.type)
              ? "Choose a JPEG, PNG, or WebP photo."
              : null
          prepared.push({
            file,
            previewUrl: URL.createObjectURL(file),
            variantId: null,
            status: error ? "invalid" : "valid",
            error,
            dimensions: null,
            checkingDimensions: !error,
          })
        }
      } catch {
        prepared.forEach((image) => URL.revokeObjectURL(image.previewUrl))
        throw new Error("Could not prepare selected photos.")
      }

      setPendingImages((current) => [...current, ...prepared])
      setImageUploadStatuses((current) => prepared.reduce((next, image) => {
        if (image.status === "valid") next[image.previewUrl] = { status: "pending" }
        return next
      }, { ...current }))
      setForm((current) => ({
        ...current,
        images: [...current.images, ...prepared.map((image) => image.previewUrl)].slice(0, MAX_IMAGES),
      }))

      const checkedImages = await Promise.all(prepared.map(async (image) => {
        if (image.status === "invalid") return image
        try {
          const dimensions = await getImageDimensions(image.file)
          if (dimensions.width <= 0 || dimensions.height <= 0) {
            return {
              ...image,
              status: "invalid",
              error: "Couldn't read this photo. Please choose another image.",
              dimensions: null,
              checkingDimensions: false,
            }
          }
          if (dimensions.width > MAX_IMAGE_DIMENSION || dimensions.height > MAX_IMAGE_DIMENSION) {
            return {
              ...image,
              status: "invalid",
              error: `This photo is larger than ${MAX_IMAGE_DIMENSION} x ${MAX_IMAGE_DIMENSION} pixels. Please choose a smaller image.`,
              dimensions,
              checkingDimensions: false,
            }
          }
          return { ...image, status: "valid", error: null, dimensions, checkingDimensions: false }
        } catch {
          return {
            ...image,
            status: "invalid",
            error: "Couldn't read this photo. Please choose another image.",
            dimensions: null,
            checkingDimensions: false,
          }
        }
      }))
      const checkedByUrl = new Map(checkedImages.map((image) => [image.previewUrl, image]))
      setPendingImages((current) => current.map((image) => checkedByUrl.get(image.previewUrl) || image))
      setImageUploadStatuses((current) => {
        const next = { ...current }
        checkedImages.forEach((image) => {
          if (image.status === "invalid") delete next[image.previewUrl]
          else if (next[image.previewUrl]) next[image.previewUrl] = { ...next[image.previewUrl], status: "pending" }
        })
        return next
      })
      setImageError(selectionErrors.join(" "))
    } catch {
      setImageError("Couldn't prepare those photos. Please try again.")
    } finally {
      imageValidationRef.current = false
      setValidatingImages(false)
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

  async function uploadAndRegisterImage(pending, sortOrder, targetProductId, authorization, isPrimary) {
    if (pending.status !== "valid" || pendingImages.some((image) => image.status === "invalid")) return false
    let uploadMetadata = imageUploadStatuses[pending.previewUrl]?.uploadMetadata
    setImageUploadStatuses((current) => ({
      ...current,
      [pending.previewUrl]: { ...current[pending.previewUrl], status: "uploading", error: "" },
    }))
    try {
      let imageAuthorization = authorization
      for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
          if (!uploadMetadata) {
            imageAuthorization ||= (await authorizeProductImages(targetProductId, [{
              variantId: pending.variantId ?? null,
            }]))[0]
            uploadMetadata = await uploadAuthorizedProductImage(imageAuthorization, pending.file)
            setImageUploadStatuses((current) => ({
              ...current,
              [pending.previewUrl]: { ...current[pending.previewUrl], status: "uploading", uploadMetadata },
            }))
          }
          await registerProductImage(targetProductId, uploadMetadata, {
            altText: form.name.trim(),
            isPrimary,
            sortOrder,
          })
          setImageUploadStatuses((current) => ({
            ...current,
            [pending.previewUrl]: { status: "done", uploadMetadata },
          }))
          return true
        } catch (error) {
          if (getErrorStatus(error) !== 410 || attempt > 0) throw error
          uploadMetadata = undefined
          imageAuthorization = undefined
        }
      }
    } catch (error) {
      const message = getUserFriendlyError(error, true)
      setImageUploadStatuses((current) => ({
        ...current,
        [pending.previewUrl]: {
          ...current[pending.previewUrl],
          status: "failed",
          uploadMetadata,
          error: message,
        },
      }))
      return false
    }
  }

  async function retryFailedImages() {
    if (!createdProductId || busy) return
    if (pendingImages.some((image) => image.status === "invalid")) return
    setBusy(true)
    setPageError("")
    const failed = pendingImages
      .map((image) => ({ image, index: form.images.indexOf(image.previewUrl) }))
      .filter(({ image }) => imageUploadStatuses[image.previewUrl]?.status === "failed")
    const orderedImages = form.images
      .map((previewUrl) => pendingImages.find((image) => image.previewUrl === previewUrl))
      .filter(Boolean)
    let allRegistered = true
    for (const { image, index } of failed) {
      const scopeVariantId = image.variantId ?? null
      const isPrimary = !orderedImages.slice(0, index).some((earlier) => (
        (earlier.variantId ?? null) === scopeVariantId
      ))
      if (!(await uploadAndRegisterImage(image, index, createdProductId, undefined, isPrimary))) {
        allRegistered = false
      }
    }
    if (allRegistered && failed.length > 0) {
      const statuses = { ...imageUploadStatuses }
      failed.forEach(({ image }) => { statuses[image.previewUrl] = { ...statuses[image.previewUrl], status: "done" } })
      setImageUploadStatuses(statuses)
      if (pendingImages.every((image) => statuses[image.previewUrl]?.status === "done")) {
        try {
          await finishProductUpload(createdProductId)
        } catch (error) {
          setPageError(getUserFriendlyError(error))
        }
      }
    }
    setBusy(false)
  }

  function startNewProduct() {
    pendingImages.forEach((image) => URL.revokeObjectURL(image.previewUrl))
    setPendingImages([])
    setImageUploadStatuses({})
    setCreatedProductId("")
    setCreatedIsActive(false)
    setForm(emptyForm())
    setErrors({})
    setImageError("")
    setPageError("")
    setSuccess("")
    setSelectedImage(0)
  }

  function showProductUploadedToast(message = "Product created") {
    if (uploadToastTimerRef.current !== null) clearTimeout(uploadToastTimerRef.current)
    setUploadToastMessage(message)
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

  function resetAfterSuccessfulCreate() {
    const queuedImages = pendingImagesRef.current
    pendingImagesRef.current = []
    queuedImages.forEach((image) => URL.revokeObjectURL(image.previewUrl))
    setPendingImages([])
    setImageUploadStatuses({})
    setCreatedProductId("")
    setCreatedIsActive(false)
    setForm(emptyForm())
    setErrors({})
    setImageError("")
    setPageError("")
    setSuccess("")
    setSelectedImage(0)
    setPage(1)
    if (fileRef.current) fileRef.current.value = ""
  }

  async function finishProductUpload(targetProductId, shouldBeActive = createdIsActive) {
    const response = await setProductStatus(targetProductId, Boolean(shouldBeActive))
    const [refreshedProducts] = await Promise.all([
      getProducts(),
      useCatalogStore.getState().loadProducts(),
    ])
    setItems(sortProductsNewestFirst(refreshedProducts))
    const statusResult = normalizeProductStatusResponse(response, targetProductId)
    if (statusResult.isActive !== Boolean(shouldBeActive)) {
      throw new Error("The product status response did not match the requested status.")
    }
    const refreshedProduct = refreshedProducts.find((product) => getProductIdentifier(product) === statusResult.productId)
    if (!refreshedProduct || typeof refreshedProduct.isActive !== "boolean"
      || refreshedProduct.isActive !== statusResult.isActive) {
      throw new Error("The refreshed catalog did not confirm the product status.")
    }
    setPage(1)
    resetAfterSuccessfulCreate()
    showProductUploadedToast()
  }

  function validateProduct() {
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
      .flatMap((product) => Array.isArray(product.variants) ? product.variants : [])
      .map((variant) => String(variant.sku || "").trim().toLocaleLowerCase())
    if (skuValues.some((sku) => sku && existingSkus.includes(sku))) {
      nextErrors.variants = "SKU must be unique across products."
    }
    try {
      validateProductImages(pendingImages.map((image) => image.file))
      if (pendingImages.length !== form.images.length) {
        nextErrors.images = "Every product image must be ready to upload."
      }
    } catch (error) {
      nextErrors.images = error.message
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  async function submitProduct(isActive) {
    setPageError("")
    setSuccess("")
    if (imageValidationRef.current) return
    if (pendingImages.some((image) => image.status === "invalid")) {
      setImageError("Remove or replace the highlighted photos before continuing.")
      return
    }
    if (isActive && !form.isActive) return
    if (createdProductId) return
    if (!validateProduct()) return

    const payload = {
      name: form.name.trim(),
      ...(form.description.trim() ? { description: form.description.trim() } : {}),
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
    let createdId = ""
    try {
      const created = await createProduct(payload)
      const savedId = String(created.productId)
      createdId = savedId
      setCreatedProductId(savedId)
      setCreatedIsActive(Boolean(isActive && form.isActive))
      let allRegistered = true
      const orderedImages = form.images
        .map((previewUrl) => pendingImages.find((image) => image.previewUrl === previewUrl))
        .filter(Boolean)
      const authorizations = await authorizeProductImages(savedId, orderedImages.map((image) => ({
        variantId: image.variantId ?? null,
      })))
      for (const [index, pending] of orderedImages.entries()) {
        const scopeVariantId = pending.variantId ?? null
        const isPrimary = !orderedImages.slice(0, index).some((earlier) => (
          (earlier.variantId ?? null) === scopeVariantId
        ))
        if (!(await uploadAndRegisterImage(pending, index, savedId, authorizations[index], isPrimary))) {
          allRegistered = false
        }
      }
      if (allRegistered) {
        try {
          await finishProductUpload(savedId, Boolean(isActive && form.isActive))
        } catch (error) {
          setPageError(getUserFriendlyError(error))
        }
      }
    } catch (error) {
      if (createdId) {
        setImageUploadStatuses((current) => Object.fromEntries(pendingImages.map((image) => [
          image.previewUrl,
          {
            ...current[image.previewUrl],
            status: "failed",
            error: getUserFriendlyError(error, true),
          },
        ])))
      } else {
        setPageError(getUserFriendlyError(error))
      }
    }
    setBusy(false)
  }

  function toggleProduct(product, nextIsActive) {
    if (statusSubmittingRef.current) return
    const productId = getProductIdentifier(product)
    if (!productId) {
      showProductUploadedToast("Couldn't update this product. Refresh the catalog and try again.")
      return
    }
    setPageError("")
    setStatusError("")
    setStatusTarget({ product, productId, nextIsActive })
  }

  function closeStatusConfirmation() {
    if (statusSubmittingRef.current) return
    setStatusTarget(null)
    setStatusError("")
  }

  async function confirmStatusChange() {
    if (!statusTarget || statusSubmittingRef.current) return
    const { productId, nextIsActive } = statusTarget
    statusSubmittingRef.current = true
    setStatusSubmitting(true)
    setStatusError("")
    try {
      let response
      try {
        response = await setProductStatus(productId, nextIsActive)
      } catch (error) {
        if (getErrorStatus(error) === 404) {
          try {
            setItems(sortProductsNewestFirst(await getProducts()))
            setPageError("Product not found. The catalog was refreshed.")
          } catch {
            setPageError("Product not found. The catalog could not be refreshed.")
          }
          setStatusTarget(null)
        } else {
          setStatusError(getUserFriendlyError(error))
        }
        return
      }

      const [products] = await Promise.all([
        getProducts(),
        useCatalogStore.getState().loadProducts(),
      ])
      const refreshedProducts = sortProductsNewestFirst(products)
      setItems(refreshedProducts)

      let result
      try {
        result = normalizeProductStatusResponse(response, productId)
      } catch {
        setStatusTarget(null)
        setPageError("The catalog was refreshed, but the status update could not be confirmed. Check the product status before retrying.")
        return
      }
      const refreshedProduct = refreshedProducts.find((item) => getProductIdentifier(item) === result.productId)
      if (!refreshedProduct || typeof refreshedProduct.isActive !== "boolean") {
        setStatusTarget(null)
        setPageError("The catalog was refreshed, but this product's status is unavailable.")
        return
      }
      if (refreshedProduct.isActive !== result.isActive) {
        setStatusTarget(null)
        setPageError("The refreshed catalog does not match the status confirmation. Check the product status.")
        return
      }
      setStatusTarget(null)
      showProductUploadedToast(`Product ${refreshedProduct.isActive ? "activated" : "deactivated"}`)
    } catch {
      setStatusTarget(null)
      setPageError("The status update was received, but the catalog could not be refreshed. Refresh and check the product status.")
    } finally {
      statusSubmittingRef.current = false
      setStatusSubmitting(false)
    }
  }

  function openDeleteModal(product) {
    const productId = String(product.backendId || "")
    if (!productId || deletingIdsRef.current.has(productId)) return
    setDeleteError("")
    setTargetProduct(product)
  }

  function closeDeleteModal() {
    const productId = String(targetProduct?.backendId || "")
    if (productId && deletingIdsRef.current.has(productId)) return
    setTargetProduct(null)
    setDeleteError("")
  }

  async function confirmDelete() {
    if (!targetProduct) return
    const productId = String(targetProduct.backendId || "")
    if (!productId || deletingIdsRef.current.has(productId)) return
    deletingIdsRef.current.add(productId)
    setDeletingIds((current) => new Set(current).add(productId))
    setPageError("")
    try {
      await deleteProduct(productId)
      setItems((current) => current.filter((item) => String(item.backendId) !== productId))
      setTargetProduct(null)
      setDeleteError("")
      showProductUploadedToast("Product deleted")
    } catch (deleteError) {
      if (deleteError.status === 404) {
        try {
          const refreshedProducts = await getProducts()
          setItems(sortProductsNewestFirst(refreshedProducts)
            .filter((item) => String(item.backendId) !== productId))
          setPageError("Product not found. The catalog was refreshed.")
        } catch {
          setItems((current) => current.filter((item) => String(item.backendId) !== productId))
          setPageError("Product not found. The local row was removed, but the catalog could not be refreshed.")
        }
        setTargetProduct(null)
        setDeleteError("")
        showProductUploadedToast("Product removed from catalog")
      } else {
        setDeleteError(getUserFriendlyError(deleteError))
      }
    } finally {
      deletingIdsRef.current.delete(productId)
      setDeletingIds((current) => {
        const next = new Set(current)
        next.delete(productId)
        return next
      })
    }
  }

  if (loading) return <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">Loading catalog…</p>

  return (
    <div className="admin-product-form space-y-5">
      {uploadToastVisible && (
        <div role="status" aria-live="polite" className="fixed right-4 top-4 z-50 flex items-center gap-4 rounded-lg bg-emerald-700 px-4 py-3 text-sm font-semibold text-white shadow-lg">
          <span>{uploadToastMessage}</span>
          <button type="button" aria-label="Close notification" onClick={dismissProductUploadedToast} className="grid h-6 w-6 place-items-center rounded hover:bg-white/15">
            <FiX aria-hidden />
          </button>
        </div>
      )}
      {targetProduct && (
        <ConfirmDeleteModal
          product={targetProduct}
          isDeleting={deletingIds.has(String(targetProduct.backendId))}
          error={deleteError}
          onCancel={closeDeleteModal}
          onConfirm={confirmDelete}
        />
      )}
      {statusTarget && (
        <ProductStatusConfirmModal
          product={statusTarget.product}
          nextIsActive={statusTarget.nextIsActive}
          isSubmitting={statusSubmitting}
          error={statusError}
          onCancel={closeStatusConfirmation}
          onConfirm={confirmStatusChange}
        />
      )}
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#1456F0]">Admin workspace</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Post Product</h1>
          <p className="mt-1 text-sm text-slate-500">Add and manage products in your catalog.</p>
        </div>
      </header>

      {pageError && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{pageError}</p>}
      {success && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">{success}</p>}
      {unknownStatusCount > 0 && <p role="status" className="text-xs text-amber-700">{unknownStatusCount} product{unknownStatusCount === 1 ? "" : "s"} have no confirmed active status in the catalog response.</p>}

      <section aria-label="Catalog summary" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          ["Active Products", activeCount],
          ["Categories", categoryCount],
          ["Inactive Products", inactiveCount],
        ].map(([label, value]) => (
          <article key={label} className="min-w-0 rounded-xl border px-4 py-3.5" style={{ backgroundColor: "var(--surface)", borderColor: "var(--line)" }}>
            <p className="text-xs font-medium sm:text-sm" style={{ color: "var(--muted)" }}>{label}</p>
            <p className="mt-1 text-2xl font-bold leading-none tabular-nums" style={{ color: "var(--text)" }}>{value}</p>
          </article>
        ))}
      </section>

      <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(290px,0.9fr)]">
            <section className={`${CARD} min-w-0`}>
              <div className="mb-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-bold">Post New Product</h2>
                </div>
                <p className="mt-1 text-sm text-slate-500">Add a product with up to {MAX_IMAGES} photos</p>
              </div>

              <form onSubmit={(event) => { event.preventDefault(); submitProduct(true) }} className="space-y-4">
                <section>
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold">Product Images <span className="text-rose-600">*</span></p>
                    <span className="text-xs font-medium tabular-nums text-slate-500">{form.images.length} / {MAX_IMAGES}</span>
                  </div>
                  {invalidImageCount > 0 && (
                    <p role="alert" className="mt-2 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
                      Remove or replace the highlighted photo{invalidImageCount === 1 ? "" : "s"} before continuing.
                    </p>
                  )}
                  <div
                    className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4"
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={(event) => { event.preventDefault(); handleImageFiles(event.dataTransfer.files) }}
                  >
                    {form.images.map((image, index) => {
                      const queuedImage = pendingImages.find((item) => item.previewUrl === image)
                      const uploadStatus = imageUploadStatuses[image]
                      const isInvalid = queuedImage?.status === "invalid" || uploadStatus?.status === "failed"
                      const itemError = queuedImage?.status === "invalid" ? queuedImage.error : uploadStatus?.error
                      const displayStatus = queuedImage?.checkingDimensions
                        ? "checking"
                        : queuedImage?.status === "invalid"
                          ? "invalid"
                          : uploadStatus?.status || "pending"
                      return (
                        <div key={`${image.slice(0, 40)}-${index}`} className="min-w-0">
                          <div
                            data-invalid={isInvalid ? "true" : undefined}
                            className={`group relative aspect-square overflow-hidden rounded-lg border bg-white ${isInvalid ? "border-red-500 ring-2 ring-red-400/70 dark:border-red-400 dark:ring-red-400/60" : "border-slate-200"}`}
                          >
                            <img src={image} alt={`${form.name || "Product"} photo ${index + 1}`} className="h-full w-full object-contain" />
                            {index === 0
                              ? <span className="absolute bottom-2 left-2 rounded-md bg-[#1456F0] px-2 py-1 text-[10px] font-bold text-white">Primary</span>
                              : <button type="button" disabled={Boolean(createdProductId)} onClick={() => setCover(index)} className="absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-white/95 px-2 py-1 text-[10px] font-semibold text-slate-700 shadow-sm hover:text-[#1456F0] disabled:opacity-50">Set Primary</button>}
                            <button type="button" disabled={Boolean(createdProductId)} onClick={() => removeImage(index)} aria-label={`Remove product photo ${index + 1}`} className="absolute right-1.5 top-1.5 rounded-md border border-slate-200 bg-white/95 px-2 py-1 text-xs font-semibold text-slate-700 shadow-sm hover:text-rose-600 disabled:opacity-50">
                              Remove
                            </button>
                          </div>
                          <p className={`mt-1 text-xs font-medium ${isInvalid ? "text-red-700 dark:text-red-300" : "text-slate-500"}`}>
                            {displayStatus}
                          </p>
                          {itemError && <p role="alert" className="mt-1 rounded-md border border-red-200 bg-red-50 px-2 py-1 text-xs leading-snug text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">{itemError}</p>}
                        </div>
                      )
                    })}
                    {form.images.length < MAX_IMAGES && (
                      <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        disabled={busy || validatingImages || Boolean(createdProductId)}
                        className="admin-product-dropzone flex aspect-square flex-col items-center justify-center rounded-lg border border-dashed border-slate-400 bg-slate-50 px-2 text-center transition hover:border-blue-500 hover:bg-blue-50/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 focus-visible:ring-offset-2 disabled:opacity-60"
                      >
                        <FiUpload aria-hidden className="text-lg text-slate-500" />
                        <span className="mt-2 text-xs font-semibold text-slate-700">+ Add photo</span>
                        <span className="mt-1 text-[10px] text-slate-500">{MAX_IMAGES - form.images.length} slot{MAX_IMAGES - form.images.length === 1 ? "" : "s"} left (max {MAX_IMAGES})</span>
                      </button>
                    )}
                  </div>
                  {form.images.length > 0 && (
                    <ul className="mt-3 space-y-2" aria-label="Image upload status">
                      {form.images.map((image, index) => {
                        const queuedImage = pendingImages.find((item) => item.previewUrl === image)
                        const uploadStatus = imageUploadStatuses[image]
                        const status = queuedImage?.checkingDimensions
                          ? "Checking photo dimensions"
                          : queuedImage?.status === "invalid"
                            ? "Invalid"
                            : uploadStatus?.status || "Pending"
                        return (
                          <li key={`${image.slice(0, 40)}-status-${index}`} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs">
                            <span className="font-medium text-slate-700">
                              {index === 0 ? "Primary image" : `Image ${index + 1}`}
                            </span>
                            <span className={queuedImage?.status === "invalid" || uploadStatus?.status === "failed"
                              ? "font-semibold text-red-700 dark:text-red-300"
                              : uploadStatus?.status === "done"
                                ? "font-semibold text-emerald-700"
                                : "text-slate-500"}>
                              {status}
                            </span>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                  <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy || validatingImages || Boolean(createdProductId)} className="sr-only" aria-label="Add product images" onChange={(event) => { handleImageFiles(event.target.files); event.target.value = "" }} />
                  <p className="mt-2 text-xs text-slate-500">First image in each variant scope is primary · JPEG, PNG, or WebP · Up to {MAX_IMAGES} images</p>
                  {imageError && <p role="alert" className="mt-1 text-xs font-medium text-rose-600">{imageError}</p>}
                  {errors.images && <p role="alert" className="mt-1 text-xs font-medium text-rose-600">{errors.images}</p>}
                </section>

                {createdProductId && (
                  <>
                    {Object.values(imageUploadStatuses).some(({ status }) => status === "failed") && (
                      <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-3 text-sm text-amber-900">
                        <span role="alert">Product created, but one or more images failed. Retry failed images; the product will not be recreated.</span>
                        <button type="button" disabled={busy} onClick={retryFailedImages} className="rounded-md border border-amber-400 bg-white px-3 py-1.5 text-xs font-semibold disabled:opacity-50">Retry failed images</button>
                      </div>
                    )}
                    <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-3 text-sm text-emerald-800">
                      <span>Product created</span>
                      <button type="button" onClick={startNewProduct} className="rounded-md border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold">Create another product</button>
                    </div>
                  </>
                )}

                <div>
                  <label htmlFor="admin-name" className="text-sm font-semibold">Product Name <span className="text-rose-600">*</span></label>
                  <input id="admin-name" required maxLength={150} value={form.name} onChange={(event) => updateField("name", event.target.value)} placeholder="Enter product name" className={INPUT} />
                  {errors.name && <p role="alert" className="mt-1 text-xs text-rose-600">{errors.name}</p>}
                  {form.name.trim() && <p className="mt-1 text-xs text-slate-500">Slug: {uniqueSlug(form.name, items)}</p>}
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
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{categoryMap.get(form.categoryId)?.title || "CATEGORY"}</p>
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
                <button type="button" disabled={!publishReady || !form.isActive || priceError || busy || validatingImages || Boolean(createdProductId)} onClick={() => submitProduct(true)} className="mt-4 min-h-11 w-full rounded-lg bg-[#1456F0] px-4 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400">
                  {createdProductId ? "Product Created" : validatingImages ? "Checking photos…" : busy ? "Saving…" : "Activate Product"}
                </button>
                <p className="mt-2 text-center text-xs text-slate-500">
                  {!publishReady ? "Fill all required (*) fields to activate" : !form.isActive ? "Turn on Active on Storefront to activate" : priceError ? "Enter a valid price to activate" : "Ready to activate"}
                </p>
                <button type="button" disabled={busy || validatingImages || hasInvalidImages || Boolean(createdProductId)} onClick={() => submitProduct(false)} className="mt-3 min-h-11 w-full rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60">
                  {createdProductId ? "Product Created" : validatingImages ? "Checking photos…" : busy ? "Saving…" : "Save as Inactive"}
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
                  <table className="w-full min-w-[650px] text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                      <tr><th className="py-3 pr-3">Product</th><th className="px-3 py-3">Category</th><th className="px-3 py-3">Price</th><th className="px-3 py-3">Photos</th><th className="px-3 py-3">Status</th><th className="px-3 py-3 text-right">Actions</th></tr>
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
                          <td className="px-3 py-3 font-semibold tabular-nums">{getProductPrice(product)}</td>
                          <td className="px-3 py-3 text-slate-600">{Math.min(MAX_IMAGES, product.images?.length || (product.image ? 1 : 0))} / {MAX_IMAGES}</td>
                          <td className="px-3 py-3"><ProductStatus isActive={product.isActive} /></td>
                          <td className="px-3 py-3">
                            <div className="flex justify-end gap-1">
                              <button type="button" disabled={statusSubmitting} onClick={() => toggleProduct(product, product.isActive ? false : true)} className="min-h-8 rounded-md px-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40">{product.isActive ? "Deactivate" : "Activate"}</button>
                              <button type="button" disabled={!product.backendId || deletingIds.has(String(product.backendId))} onClick={() => openDeleteModal(product)} className="min-h-8 rounded-md px-2 text-xs font-semibold text-rose-600 disabled:cursor-not-allowed disabled:opacity-50">Delete</button>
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
                        <p className="mt-1 truncate text-xs text-slate-500">{getCategoryLabel(product, categoryMap) || "—"} · {getProductPrice(product)}</p>
                        <div className="mt-2 flex flex-wrap gap-3">
                          <button type="button" disabled={statusSubmitting} onClick={() => toggleProduct(product, product.isActive ? false : true)} className="text-xs font-semibold text-slate-600 disabled:cursor-not-allowed disabled:opacity-40">{product.isActive ? "Deactivate" : "Activate"}</button>
                          <button type="button" disabled={!product.backendId || deletingIds.has(String(product.backendId))} onClick={() => openDeleteModal(product)} className="text-xs font-semibold text-rose-600 disabled:cursor-not-allowed disabled:opacity-50">Delete</button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
          </section>
    </div>
  )
}
