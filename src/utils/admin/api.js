import axios from "axios"
import { ADMIN_EXPIRY_KEY, ADMIN_TOKEN_KEY, apiClient } from "../../services/apiClient.js"

let onSessionInvalidated = () => {}
let expiryTimer = null
let scheduledExpiry = null

export function setSessionInvalidationHandler(handler) {
  onSessionInvalidated = handler || (() => {})
}

function scheduleSessionExpiry(expiresAt) {
  if (scheduledExpiry === expiresAt) return
  if (expiryTimer !== null) clearTimeout(expiryTimer)
  scheduledExpiry = expiresAt
  expiryTimer = setTimeout(() => {
    if (Date.now() >= expiresAt) clearSession(true)
    expiryTimer = null
    scheduledExpiry = null
  }, Math.max(0, expiresAt - Date.now()))
}

function clearSession(notify = false) {
  if (expiryTimer !== null) clearTimeout(expiryTimer)
  expiryTimer = null
  scheduledExpiry = null
  sessionStorage.removeItem(ADMIN_TOKEN_KEY)
  sessionStorage.removeItem(ADMIN_EXPIRY_KEY)
  if (notify) onSessionInvalidated()
}

export const getToken = () => {
  const token = sessionStorage.getItem(ADMIN_TOKEN_KEY)
  const expiresAt = Number(sessionStorage.getItem(ADMIN_EXPIRY_KEY))
  if (!token) return null
  if (!Number.isFinite(expiresAt) || Date.now() >= expiresAt) {
    clearSession(true)
    return null
  }
  scheduleSessionExpiry(expiresAt)
  return token
}

export const isLoggedIn = () => Boolean(getToken())
export const logout = () => clearSession()

function unwrapResponseData(response) {
  let data = response
  for (let depth = 0; depth < 2 && data?.data && typeof data.data === "object"; depth += 1) {
    data = data.data
  }
  return data
}

function describeResponseShape(response) {
  if (Array.isArray(response)) return `array(${response.length})`
  if (response && typeof response === "object") return Object.keys(response)
  return response === null ? "null" : typeof response
}

function redactDiagnosticData(value) {
  if (Array.isArray(value)) return value.map(redactDiagnosticData)
  if (!value || typeof value !== "object") return value
  return Object.fromEntries(Object.entries(value).map(([key, entry]) => [
    key,
    /secret|token|authorization|signature|api.?key/i.test(key)
      ? "[redacted]"
      : redactDiagnosticData(entry),
  ]))
}

function messageFromErrorValue(value) {
  if (typeof value === "string") return value.trim()
  if (Array.isArray(value)) {
    return value.map(messageFromErrorValue).filter(Boolean).join("; ")
  }
  if (!value || typeof value !== "object") return ""

  for (const key of ["message", "msg", "error", "errors", "validationErrors", "details"]) {
    const message = messageFromErrorValue(value[key])
    if (message) return message
  }
  return ""
}

function getRootCause(error) {
  let cause = error
  while (cause?.cause && cause.cause !== cause) cause = cause.cause
  return cause
}

function adminGetLogTag(path) {
  if (path === "/auth/me") return "[AUTH_ME]"
  if (path === "/admin/categories") return "[CATEGORIES]"
  if (path === "/brands") return "[BRANDS]"
  if (path === "/attributes") return "[ATTRIBUTES]"
  if (path.startsWith("/admin/products/")) return "[ADMIN_PRODUCT]"
  return "[ADMIN_GET]"
}

async function request(path, config = {}) {
  const isLogin = path === "/auth/login"
  const token = isLogin ? null : getToken()
  if (!isLogin && !token) {
    clearSession(true)
    throw new Error("Session expired. Please sign in again.")
  }

  try {
    const response = await apiClient.request({
      url: path,
      ...config,
      headers: {
        ...(config.headers || {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
    if (String(config.method || "get").toLowerCase() === "get" && path !== "/admin/products") {
      console.log(adminGetLogTag(path), {
        url: path,
        raw: redactDiagnosticData(response.data),
      })
    }
    return response.data
  } catch (error) {
    if (error.response?.status === 401 && !isLogin) {
      clearSession(true)
    }
    const message = messageFromErrorValue(error.response?.data) || error.message || "Request failed."
    throw new Error(message, { cause: error })
  }
}

export async function adminLogin(email, password) {
  const response = await request("/auth/login", {
    method: "POST",
    data: { email, password },
  })
  const data = unwrapResponseData(response)
  const accessToken = data?.accessToken

  if (!accessToken) throw new Error("The login response did not include an access token.")
  const expiresIn = Number(data.expiresIn ?? 900)
  if (!Number.isFinite(expiresIn) || expiresIn <= 0) {
    throw new Error("The login response included an invalid token lifetime.")
  }
  const expiresAt = Date.now() + expiresIn * 1000
  sessionStorage.setItem(ADMIN_TOKEN_KEY, accessToken)
  sessionStorage.setItem(ADMIN_EXPIRY_KEY, String(expiresAt))
  scheduleSessionExpiry(expiresAt)
  const adminRole = String(data?.admin?.role || "").toUpperCase()
  if (adminRole && !["OWNER", "STAFF"].includes(adminRole)) {
    logout()
    throw new Error("This account is not authorized to access the admin dashboard.")
  }
  if (!(await validateSession())) {
    logout()
    throw new Error("The server did not confirm an active OWNER or STAFF admin session.")
  }
  return true
}

export async function validateSession() {
  if (!getToken()) return false
  try {
    const data = await request("/auth/me")
    const body = unwrapResponseData(data)
    const user = body?.admin || body?.user || body
    const role = String(user?.role || "").toUpperCase()
    const valid = ["OWNER", "STAFF"].includes(role)
      && user?.isActive !== false
      && user?.active !== false
      && String(user?.status || "ACTIVE").toUpperCase() !== "INACTIVE"
    if (!valid) {
      console.error("GET /auth/me returned an unrecognized or inactive admin session.", {
        responseShape: describeResponseShape(body),
        role: role || null,
      })
      clearSession(true)
    }
    return valid
  } catch (error) {
    const cause = getRootCause(error)
    const response = cause.response?.data
    const status = cause.response?.status ?? null
    console.error("GET /auth/me failed during admin session validation.", {
      status,
      responseShape: describeResponseShape(response),
      message: response?.message || cause.message || "Unknown request error",
    })
    throw new Error(
      status
        ? `Could not verify the admin session (HTTP ${status}). Please try signing in again.`
        : "Could not verify the admin session because the server request failed. Please try again.",
      { cause: error },
    )
  }
}

function asList(data) {
  const list = Array.isArray(data)
    ? data
    : data?.items
      || data?.products
      || data?.categories
      || data?.brands
      || data?.attributes
      || data?.data?.items
      || data?.data?.products
      || data?.data?.categories
      || data?.data?.brands
      || data?.data?.attributes
      || data?.data
      || []
  return Array.isArray(list) ? list : []
}

function backendIdValue(record, prefix) {
  const field = `${prefix}Id`
  return [record?.[field], record?.id, record?._id]
    .find((value) => value != null && String(value).trim() !== "")
}

function normalizeBackendId(record, prefix) {
  const value = backendIdValue(record, prefix)
  return value == null ? "" : String(value).trim()
}

function normalizeProduct(product, index = 0) {
  const id = normalizeBackendId(product, "product")
  const categoryRecord = product.category && typeof product.category === "object"
    ? product.category
    : null
  const categoryId = backendIdValue(categoryRecord, "category") ?? product.categoryId
  const images = Array.isArray(product.images)
    ? product.images.map((image) => typeof image === "string"
      ? image
      : image.url || image.secureUrl || image.secure_url || image.imageUrl || "")
      .filter(Boolean)
    : []
  const category = categoryRecord
    ? categoryRecord.slug || categoryRecord.categoryId || categoryRecord.id || categoryRecord._id || ""
    : product.category || ""
  const key = id ? `product-id-${encodeURIComponent(id)}` : `product-index-${index}`
  return {
    ...product,
    id: id || key,
    backendId: id,
    key,
    category,
    categoryId: categoryId == null ? "" : String(categoryId).trim(),
    images,
    isActive: Boolean(product.isActive),
  }
}

function normalizeProducts(data) {
  const seenIds = new Set()
  const seenFallbacks = new Set()
  return asList(data).flatMap((product, index) => {
    if (!product || typeof product !== "object") {
      console.warn(`Ignored invalid product entry at index ${index}.`)
      return []
    }

    const id = normalizeBackendId(product, "product")
    if (id && seenIds.has(id)) {
      console.warn(`Ignored duplicate product ID at index ${index}.`)
      return []
    }
    if (!id) {
      const name = String(product.name || "").trim().toLocaleLowerCase()
      if (!name) {
        console.warn(`Ignored empty product entry at index ${index}.`)
        return []
      }
      const category = String(product.category?.slug || product.category || "").trim().toLocaleLowerCase()
      const fallbackIdentity = [
        product.slug || name,
        category,
        product.condition || "",
        product.price ?? "",
      ].join("|").toLocaleLowerCase()
      if (seenFallbacks.has(fallbackIdentity)) {
        console.warn(`Ignored duplicate ID-less product entry at index ${index}.`)
        return []
      }
      seenFallbacks.add(fallbackIdentity)
    }
    if (id) seenIds.add(id)
    return [normalizeProduct(product, index)]
  })
}

function normalizeReferences(data, prefix) {
  const seenIds = new Set()
  const seenFallbacks = new Set()
  const seenSlugs = new Set()

  return asList(data).flatMap((record, index) => {
    if (!record || typeof record !== "object") {
      console.warn(`Ignored invalid ${prefix} reference at index ${index}.`)
      return []
    }

    const backendId = normalizeBackendId(record, prefix)
    const backendIdValueForWrite = backendId ? backendIdValue(record, prefix) : null
    const slug = String(record.slug || "").trim()
    const label = String(record.title || record.name || record.label || "").trim()
    const fallbackIdentity = (slug || label).toLocaleLowerCase()
    if (!backendId && !fallbackIdentity) {
      console.warn(`Ignored empty ${prefix} reference at index ${index}.`)
      return []
    }
    if (prefix === "category" && !slug && !backendId) {
      console.warn(`Ignored ${prefix} reference without a usable slug at index ${index}.`)
      return []
    }
    if (prefix === "category" && !backendId) {
      console.warn(`Ignored category reference without a backend ID at index ${index}.`)
      return []
    }
    if (backendId && seenIds.has(backendId)) {
      console.warn(`Ignored duplicate ${prefix} ID at index ${index}.`)
      return []
    }
    if (!backendId && seenFallbacks.has(fallbackIdentity)) {
      console.warn(`Ignored duplicate ${prefix} reference at index ${index}.`)
      return []
    }
    if (prefix === "category" && slug && seenSlugs.has(slug.toLocaleLowerCase())) {
      console.warn(`Ignored duplicate category slug at index ${index}.`)
      return []
    }

    if (backendId) seenIds.add(backendId)
    else seenFallbacks.add(fallbackIdentity)
    if (prefix === "category" && slug) seenSlugs.add(slug.toLocaleLowerCase())

    const key = backendId
      ? `${prefix}-id-${encodeURIComponent(backendId)}`
      : `${prefix}-index-${index}`
    return [{
      ...record,
      id: backendId,
      backendId: backendIdValueForWrite,
      key,
      slug: slug || backendId,
      title: label || slug || backendId,
    }]
  })
}

export async function getProducts() {
  const raw = await request("/admin/products")
  const list = asList(raw)
  console.log("[ADMIN_LIST]", {
    raw: redactDiagnosticData(raw),
    list: redactDiagnosticData(list),
  })
  return normalizeProducts(raw)
}

export async function getCategories() {
  return normalizeReferences(await request("/admin/categories"), "category")
}

export async function getBrands() {
  return normalizeReferences(await request("/brands"), "brand")
}

export async function getAttributes() {
  return normalizeReferences(await request("/attributes"), "attribute")
}

export async function getLiveProducts() {
  const raw = await request("/admin/products", { params: { isActive: true } })
  console.log("[ADMIN_LIVE_PRODUCTS]", redactDiagnosticData(raw))
  return normalizeProducts(raw)
}

export async function getProduct(id) {
  const data = await request(`/admin/products/${encodeURIComponent(id)}`)
  const product = data?.product || data?.data?.product || data?.data || data
  return product ? normalizeProduct(product) : null
}

export async function saveProduct(product, { categoryId } = {}) {
  const fields = Object.fromEntries(Object.entries(product).filter(([key]) =>
    !["id", "_id", "category", "status", "images", "image"].includes(key)))
  const payload = {
    ...fields,
    isActive: Boolean(product.isActive),
  }
  const response = product.id
    ? await request(`/products/${encodeURIComponent(product.id)}`, { method: "PUT", data: payload })
    : await request("/products", { method: "POST", data: payload })
  const saved = response?.product || response?.data?.product || response?.data || response
  const productId = saved?.id || saved?.productId || saved?._id || product.id
  if (!productId) throw new Error("The product response did not include an id.")
  if (categoryId != null && String(categoryId).trim() !== "") {
    await request(`/products/${encodeURIComponent(productId)}/categories`, {
      method: "PUT",
      data: { categoryIds: [categoryId] },
    })
  }
  return normalizeProduct(saved)
}

function positiveInteger(value, field) {
  const parsed = Number(value)
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    throw new Error(`${field} must be a positive integer.`)
  }
  return parsed
}

function productContractPayload({ name, description, brandId, categoryIds, variants }) {
  const productName = String(name || "").trim()
  if (!productName || productName.length > 150) {
    throw new Error("Product name is required and must be 150 characters or fewer.")
  }
  if (!Array.isArray(categoryIds) || categoryIds.length === 0) {
    throw new Error("Choose at least one category.")
  }
  const parsedCategoryIds = [...new Set(categoryIds.map((id) => positiveInteger(id, "Category ID")))]
  if (!Array.isArray(variants) || variants.length === 0) {
    throw new Error("Add at least one variant.")
  }
  const skus = variants.map((variant) => String(variant.sku || "").trim().toLocaleLowerCase())
  if (skus.some((sku) => !sku || sku.length > 100) || new Set(skus).size !== skus.length) {
    throw new Error("Every variant needs a unique SKU of 100 characters or fewer.")
  }

  return {
    name: productName,
    description: String(description || "").trim() || null,
    brandId: positiveInteger(brandId, "Brand"),
    categoryIds: parsedCategoryIds,
    variants: variants.map((variant) => {
      const price = Number(variant.price)
      if (!Number.isFinite(price) || price < 0) {
        throw new Error("Variant prices must be finite non-negative numbers.")
      }
      const attributes = Array.isArray(variant.attributes) ? variant.attributes : []
      const attributeIds = attributes.map((attribute) => positiveInteger(attribute.attributeId, "Attribute ID"))
      if (new Set(attributeIds).size !== attributeIds.length) {
        throw new Error("Each variant can use an attribute only once.")
      }
      return {
        sku: String(variant.sku || "").trim(),
        price,
        attributes: attributes.map((attribute, index) => {
          const optionId = attribute.optionId == null || attribute.optionId === "" ? null : attribute.optionId
          const customValue = String(attribute.customValue || "").trim()
          if (optionId != null && customValue) {
            throw new Error("An attribute must use either a predefined option or a custom value.")
          }
          if (optionId != null) {
            return {
              attributeId: attributeIds[index],
              optionId: positiveInteger(optionId, "Option ID"),
            }
          }
          if (!customValue || customValue.length > 100) {
            throw new Error("Custom attribute values must contain 1 to 100 characters.")
          }
          return {
            attributeId: attributeIds[index],
            customValue,
          }
        }),
      }
    }),
  }
}

export function validateProductImages(images) {
  const files = Array.from(images || [])
  if (files.length < 1 || files.length > 4) {
    throw new Error("Choose between 1 and 4 product images.")
  }
  const maxBytes = 3 * 1024 * 1024
  for (const file of files) {
    if (!file.size) {
      throw new Error(`${file.name || "Each image"} must not be empty.`)
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      throw new Error(`${file.name || "Each image"} must be JPEG, PNG, or WEBP.`)
    }
    if (file.size > maxBytes) {
      throw new Error(`${file.name || "Each image"} must be 3 MB or smaller.`)
    }
  }
  return files
}

function unwrapSavedProduct(response) {
  const saved = response?.product
    || response?.data?.product
    || response?.data?.data
    || response?.data
    || response
  const productId = saved?.id || saved?.productId || saved?._id
  if (productId == null || String(productId).trim() === "") {
    throw new Error("The product response did not include an id.")
  }
  const variant = Array.isArray(saved.variants) ? saved.variants[0] : null
  const variantId = saved.variantId
    ?? variant?.variantId
    ?? variant?.id
    ?? variant?._id
    ?? response?.variantId
    ?? response?.data?.variantId
  return {
    ...normalizeProduct(saved),
    id: String(productId),
    backendId: String(productId),
    productId: String(productId),
    ...(variantId == null ? {} : { variantId }),
  }
}

export async function createProduct(product, images) {
  const payload = productContractPayload(product)
  const files = validateProductImages(Array.isArray(images) ? images : [images])
  if (files.length !== 1) throw new Error("Choose exactly one primary image for product creation.")
  const serializedProduct = JSON.stringify(payload)
  if (new TextEncoder().encode(serializedProduct).byteLength > 64 * 1024) {
    throw new Error("Product details exceed the 64 KiB upload limit.")
  }
  const formData = new FormData()
  formData.append("product", serializedProduct)
  formData.append("image", files[0])
  const response = await request("/products/with-image", { method: "POST", data: formData })
  return unwrapSavedProduct(response)
}

export async function replaceProduct(id, product) {
  const payload = productContractPayload(product)
  const response = await request(`/products/${encodeURIComponent(id)}`, { method: "PUT", data: payload })
  return unwrapSavedProduct(response)
}

export async function setProductStatus(id, isActive) {
  return request(`/products/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    data: { isActive: Boolean(isActive) },
  })
}

export async function uploadImage(productId, file, {
  altText = "",
  isPrimary = false,
  sortOrder = 0,
  variantId,
} = {}) {
  if (!productId) throw new Error("Save the product before uploading its images.")
  if (file.size > 3 * 1024 * 1024) throw new Error("Images must be 3 MB or smaller.")
  if (typeof createImageBitmap !== "function") {
    throw new Error("Image dimension validation is not supported in this browser.")
  }
  const bitmap = await createImageBitmap(file)
  const validDimensions = bitmap.width <= 1600 && bitmap.height <= 1600
  bitmap.close()
  if (!validDimensions) throw new Error("Images must be no larger than 1600 × 1600 pixels.")

  const authorizationData = await request(
    `/products/${encodeURIComponent(productId)}/images/upload-authorizations`,
    { method: "POST", data: variantId == null ? {} : { variantId } },
  )
  const authorization = authorizationData?.authorization
    || authorizationData?.data?.authorization
    || authorizationData?.data
    || authorizationData
  if (!authorization?.uploadUrl) throw new Error("The upload authorization did not include an upload URL.")
  let safeUploadUrl
  try {
    const parsedUploadUrl = new URL(authorization.uploadUrl)
    parsedUploadUrl.username = ""
    parsedUploadUrl.password = ""
    parsedUploadUrl.search = ""
    parsedUploadUrl.hash = ""
    safeUploadUrl = parsedUploadUrl.toString()
  } catch {
    safeUploadUrl = "Invalid Cloudinary upload URL"
  }

  const form = new FormData()
  const signedParams = authorization.params || authorization.signedParams || authorization.uploadParams
  const uploadOptions = authorization.uploadOptions || authorization.options || {}
  const cloudinaryFields = { ...uploadOptions, ...(signedParams || authorization) }
  const parameterAliases = {
    api_key: ["apiKey", "api_key"],
    timestamp: ["timestamp"],
    signature: ["signature"],
    public_id: ["publicId", "public_id"],
    overwrite: ["overwrite"],
    allowed_formats: ["allowedFormats", "allowed_formats"],
  }
  for (const [field, aliases] of Object.entries(parameterAliases)) {
    const key = aliases.find((alias) => Object.hasOwn(cloudinaryFields, alias))
    if (!key) continue
    const value = cloudinaryFields[key]
    if (value == null || typeof value === "object" && !Array.isArray(value)) continue
    form.append(field, Array.isArray(value) ? value.join(",") : String(value))
  }
  form.append("file", file)

  console.info("Cloudinary upload request diagnostics.", JSON.stringify({
    authKeys: Object.keys(authorizationData || {}),
    authorizationKeys: Object.keys(authorization || {}),
    formDataKeys: Array.from(form.keys()),
    uploadUrl: safeUploadUrl,
  }))

  let uploaded
  try {
    const response = await axios.post(authorization.uploadUrl, form, {
      headers: { Authorization: null },
    })
    uploaded = response.data
  } catch (error) {
    if (error.response) {
      const status = error?.response?.status
      const responseData = error?.response?.data
      const authorizationHeader = error?.config?.headers?.get?.("Authorization")
        ?? error?.config?.headers?.Authorization
        ?? error?.config?.headers?.authorization
      const headersSent = {
        authorization: authorizationHeader != null && authorizationHeader !== "",
      }
      const cloudinaryError = responseData?.error ?? responseData
      console.error("Cloudinary upload failed.", {
        status,
        cloudinaryError: JSON.stringify(redactDiagnosticData(cloudinaryError)),
        headersSent,
        uploadUrl: safeUploadUrl,
      })
      const message = (typeof cloudinaryError === "string" ? cloudinaryError : cloudinaryError?.message)
        || responseData?.message
        || error.message
      const surfacedError = new Error(message, { cause: error })
      Object.assign(surfacedError, { status, responseData, headersSent, uploadUrl: safeUploadUrl })
      throw surfacedError
    }
    throw error
  }
  const registration = {
    authorizationId: authorization.authorizationId || authorization.id || authorizationData?.authorizationId || authorizationData?.data?.authorizationId,
    publicId: uploaded?.public_id,
    version: uploaded?.version,
    signature: uploaded?.signature,
    altText,
    isPrimary,
    sortOrder,
  }
  if (variantId != null) registration.variantId = variantId
  if (!registration.authorizationId || !registration.publicId || !registration.version
    || !/^[a-f\d]{40}$/i.test(String(registration.signature || ""))) {
    throw new Error("The upload response is missing required image registration details.")
  }
  const imageData = await request(`/products/${encodeURIComponent(productId)}/images`, {
    method: "POST",
    data: registration,
  })
  const registeredImage = imageData?.data ?? imageData
  const imageUrl = typeof registeredImage === "string"
    ? registeredImage
    : registeredImage?.url || registeredImage?.secureUrl || registeredImage?.secure_url || registeredImage?.imageUrl
  if (!imageUrl) throw new Error("The image registration response did not include an image URL.")
  return imageUrl
}
