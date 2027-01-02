import axios from "axios"
import {
  ADMIN_EXPIRY_KEY,
  ADMIN_SESSION_EXPIRED_MESSAGE,
  ADMIN_SESSION_NOTICE_KEY,
  ADMIN_TOKEN_KEY,
  apiClient,
} from "../../services/apiClient.js"
import { filterVisibleCategories, normalizeSlug } from "../storefront/categories.js"

let onSessionInvalidated = () => {}
let expiryTimer = null
let scheduledExpiry = null
export const MAX_IMAGES_PER_PRODUCT = 4

export function getAdminUserMessage(error) {
  const status = error?.status ?? error?.cause?.response?.status
  if (status === 401) return "Couldn't sign in again. Please log in."
  if (status === 403) return "You don't have permission to complete this action."
  if (status === 409) return "This product is already being updated. Try again."
  if (status === 404) return "This product could not be found. Refresh and try again."
  if (status === 422) return "Some information couldn't be accepted. Please review it and try again."
  return "Unable to complete right now. Please try again."
}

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
  if (notify) {
    try {
      sessionStorage.setItem(ADMIN_SESSION_NOTICE_KEY, ADMIN_SESSION_EXPIRED_MESSAGE)
    } catch {
      // Session invalidation must still redirect if browser storage is unavailable.
    }
    onSessionInvalidated()
  }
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

async function request(path, config = {}, { includeHttpStatus = false } = {}) {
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
    return includeHttpStatus
      ? { responseData: response.data, httpStatus: response.status }
      : response.data
  } catch (error) {
    if (error.response?.status === 401 && !isLogin) {
      clearSession(true)
    }
    const message = messageFromErrorValue(error.response?.data) || error.message || "Request failed."
    const requestError = new Error(message, { cause: error })
    requestError.status = error.response?.status
    throw requestError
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

export async function changeAdminPassword({ currentPassword, newPassword }) {
  const { responseData, httpStatus } = await request("/auth/password", {
    method: "PATCH",
    data: { currentPassword, newPassword },
    headers: { "Content-Type": "application/json" },
  }, { includeHttpStatus: true })
  const responseBody = unwrapResponseData(responseData)

  if (
    httpStatus !== 200
    || responseBody?.status !== "success"
    || typeof responseBody.message !== "string"
    || !responseBody.message.trim()
  ) {
    throw new Error(messageFromErrorValue(responseBody) || "The server did not confirm the password change.")
  }

  return responseBody.message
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
  const snakeCaseField = `${prefix}_id`
  return [record?.[field], record?.[snakeCaseField], record?.id, record?._id]
    .find((value) => value != null && String(value).trim() !== "")
}

function normalizeBackendId(record, prefix) {
  const value = backendIdValue(record, prefix)
  return value == null ? "" : String(value).trim()
}

function normalizeActiveFlag(value) {
  if (value == null) return value
  if (typeof value === "boolean") return value
  if (typeof value === "number") return value !== 0
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase()
    if (["false", "0", "inactive", "no", ""].includes(normalized)) return false
    if (["true", "1", "active", "yes"].includes(normalized)) return true
  }
  return null
}

function normalizeProduct(product, index = 0) {
  const id = normalizeBackendId(product, "product")
  const categoryRecord = product.category && typeof product.category === "object"
    ? product.category
    : null
  const categoryId = backendIdValue(categoryRecord, "category") ?? product.categoryId ?? product.category_id
  const images = Array.isArray(product.images)
    ? product.images.map((image, imageIndex) => {
      if (typeof image === "string") {
        return { url: image, isPrimary: imageIndex === 0, sortOrder: imageIndex }
      }
      return {
        url: image?.url || image?.secureUrl || image?.secure_url || image?.imageUrl || "",
        isPrimary: image?.isPrimary === true || image?.is_primary === true,
        sortOrder: Number(image?.sortOrder ?? image?.sort_order ?? imageIndex),
      }
    })
      .filter((image) => image.url)
      .sort((left, right) => Number(right.isPrimary) - Number(left.isPrimary)
        || left.sortOrder - right.sortOrder)
      .map((image) => image.url)
    : []
  const categoryName = categoryRecord?.name || categoryRecord?.title || categoryRecord?.label
  const category = categoryRecord
    ? normalizeSlug(categoryRecord.slug || categoryName)
      || (categoryId == null ? "" : String(categoryId))
    : typeof product.category === "string"
      ? normalizeSlug(product.category)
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
    isActive: normalizeActiveFlag(product.isActive),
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
    const slug = prefix === "category"
      ? normalizeSlug(record.slug || record.name || record.title || "")
      : String(record.slug || "").trim()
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
  return filterVisibleCategories(normalizeReferences(await request("/admin/categories"), "category"))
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
    ...(String(description || "").trim() ? { description: String(description).trim() } : {}),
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
  if (files.length < 1 || files.length > MAX_IMAGES_PER_PRODUCT) {
    throw new Error(`Choose between 1 and ${MAX_IMAGES_PER_PRODUCT} product images.`)
  }
  for (const file of files) {
    if (!file.size) {
      throw new Error("Remove empty photos before uploading.")
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      throw new Error("Choose JPEG, PNG, or WebP photos.")
    }
  }
  return files
}

export async function createProduct(product) {
  const payload = productContractPayload(product)
  const response = await request("/products", { method: "POST", data: payload })
  const productId = response?.data?.productId
  if (productId == null || String(productId).trim() === "") {
    throw new Error("The product response did not include data.productId.")
  }
  return { ...response, productId: String(productId) }
}

export async function setProductStatus(id, nextIsActive) {
  try {
    const response = await request(`/products/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      data: { isActive: nextIsActive },
    }, { includeHttpStatus: true })
    if (import.meta.env.DEV) {
      console.debug("[ADMIN_PRODUCT_STATUS]", {
        productId: String(id),
        requestedIsActive: nextIsActive,
        httpStatus: response.httpStatus,
        returnedIsActive: readConfirmedProductStatus(response.responseData),
      })
    }
    return response
  } catch (error) {
    if (import.meta.env.DEV) {
      console.debug("[ADMIN_PRODUCT_STATUS]", {
        productId: String(id),
        requestedIsActive: nextIsActive,
        httpStatus: error?.status ?? error?.cause?.response?.status ?? null,
        returnedIsActive: null,
      })
    }
    throw error
  }
}

export async function setVariantStatus(productId, variantId, isActive) {
  return request(`/products/${encodeURIComponent(productId)}/variants/${encodeURIComponent(variantId)}/status`, {
    method: "PATCH",
    data: { isActive: Boolean(isActive) },
  })
}

export async function setCategoryStatus(categoryId, isActive) {
  return request(`/categories/${encodeURIComponent(categoryId)}/status`, {
    method: "PATCH",
    data: { isActive: Boolean(isActive) },
  })
}

export async function setCollectionStatus(collectionId, isActive) {
  return request(`/collections/${encodeURIComponent(collectionId)}/status`, {
    method: "PATCH",
    data: { isActive: Boolean(isActive) },
  })
}

function getStatusResponseData(response) {
  return response
    && typeof response === "object"
    && Object.prototype.hasOwnProperty.call(response, "responseData")
    ? response.responseData
    : response
}

function readConfirmedProductStatus(response) {
  const data = unwrapResponseData(getStatusResponseData(response))
  const product = data?.product
  if (typeof data?.isActive === "boolean") return data.isActive
  return typeof product?.isActive === "boolean" ? product.isActive : null
}

export function normalizeProductStatusResponse(response, fallbackProductId) {
  const responseData = getStatusResponseData(response)
  const data = unwrapResponseData(responseData)
  const product = data?.product ?? null
  const productId = data?.productId
    ?? product?.productId
    ?? product?.id
    ?? product?._id
    ?? fallbackProductId
  const isActive = readConfirmedProductStatus(responseData)
  if (typeof isActive !== "boolean") {
    const error = new Error("The product status response did not confirm the saved status.")
    error.code = "UNCONFIRMED_PRODUCT_STATUS"
    throw error
  }
  return { productId: String(productId), isActive, product, httpStatus: response?.httpStatus }
}

export function getProductIdentifier(product) {
  for (const candidate of [product?.productId, product?.id, product?.backendId]) {
    if (candidate == null) continue
    const identifier = String(candidate).trim()
    if (!identifier || /^(undefined|null|nan|0)$/i.test(identifier)) continue
    if (identifier === String(product?.key ?? "")) continue
    return identifier
  }
  return ""
}

export async function deleteProduct(productId) {
  const parsedProductId = Number(productId)
  if (!Number.isSafeInteger(parsedProductId) || parsedProductId <= 0) {
    throw new Error("Product ID must be a positive integer.")
  }

  try {
    const response = await request(`/products/${parsedProductId}`, { method: "DELETE" })
    const data = unwrapResponseData(response)
    return { productId: data?.productId ?? parsedProductId }
  } catch (error) {
    const status = error.status ?? error.cause?.response?.status
    const messages = {
      401: "Session expired. Please sign in again.",
      403: "Deleting products requires an OWNER or STAFF account.",
      404: "Product not found.",
      400: "The product could not be deleted because the request was invalid.",
      500: "The server could not delete this product. Please try again later.",
    }
    if (!messages[status]) throw error
    const deleteError = new Error(messages[status], { cause: error })
    deleteError.status = status
    throw deleteError
  }
}

export async function authorizeProductImages(productId, items = []) {
  if (!productId) throw new Error("Create the product before authorizing image uploads.")
  if (!Array.isArray(items) || items.length < 1 || items.length > 6) {
    throw new Error("Authorize between 1 and 6 product images.")
  }
  const response = await request(
    `/products/${encodeURIComponent(productId)}/images/upload-authorizations`,
    {
      method: "POST",
      data: { images: items.map((image) => ({ variantId: image.variantId ?? null })) },
    },
  )
  const authorizationData = response?.data ?? response
  const authorizations = Array.isArray(authorizationData)
    ? authorizationData
    : authorizationData?.authorizations
    || response?.authorizations
    || authorizationData?.items
    || response?.items
  if (!Array.isArray(authorizations) || authorizations.length !== items.length) {
    throw new Error("The upload authorization response did not include one authorization per image.")
  }
  return authorizations
}

export async function uploadAuthorizedProductImage(authorization, file) {
  if (!authorization?.uploadUrl) throw new Error("The upload authorization did not include an upload URL.")
  const apiKey = authorization.apiKey ?? authorization.api_key
  const publicId = authorization.publicId ?? authorization.public_id
  if ([apiKey, authorization.timestamp, authorization.signature, publicId]
    .some((value) => value == null || String(value) === "")) {
    throw new Error("The upload authorization is missing Cloudinary upload fields.")
  }
  const form = new FormData()
  form.append("api_key", String(apiKey))
  form.append("timestamp", String(authorization.timestamp))
  form.append("signature", String(authorization.signature))
  form.append("public_id", String(publicId))
  if (authorization.overwrite !== undefined && authorization.overwrite !== null) {
    form.append("overwrite", String(authorization.overwrite))
  }
  const allowedFormats = authorization.allowed_formats ?? authorization.allowedFormats
  if (allowedFormats !== undefined && allowedFormats !== null) {
    const formattedAllowedFormats = Array.isArray(allowedFormats)
      ? allowedFormats.map((format) => String(format).trim()).filter(Boolean).join(",")
      : String(allowedFormats).split(",").map((format) => format.trim()).filter(Boolean).join(",")
    form.append("allowed_formats", formattedAllowedFormats)
  }
  form.append("file", file)
  let data
  try {
    ({ data } = await axios.post(authorization.uploadUrl, form, {
      headers: { Authorization: null },
    }))
  } catch (error) {
    const responseBody = error.response?.data
    const status = error.response?.status
    let responseDetails = ""
    if (typeof responseBody === "string") {
      const bodyText = responseBody.trim()
      try {
        const parsedBody = JSON.parse(bodyText)
        responseDetails = JSON.stringify(parsedBody)
      } catch {
        responseDetails = bodyText
      }
    } else if (responseBody && typeof responseBody === "object") {
      responseDetails = JSON.stringify(responseBody)
    }
    console.error("Cloudinary direct upload failed.", {
      status: status ?? null,
      responseBody: responseBody ?? null,
    })
    const uploadError = new Error(
      `Cloudinary upload failed${status ? ` (HTTP ${status})` : ""}: ${responseDetails || error.message || "Request failed."}`,
      { cause: error },
    )
    uploadError.status = status
    throw uploadError
  }
  const metadata = {
    authorizationId: authorization.authorizationId ?? authorization.id,
    publicId: data?.public_id ?? data?.publicId,
    version: data?.version,
    signature: data?.signature,
  }
  if (!metadata.authorizationId || !metadata.publicId || metadata.version == null || !metadata.signature) {
    throw new Error("The upload response is missing required image registration details.")
  }
  return metadata
}

export async function registerProductImage(productId, metadata, {
  altText = "",
  isPrimary = false,
  sortOrder = 0,
} = {}) {
  const registration = {
    authorizationId: metadata.authorizationId,
    publicId: metadata.publicId,
    version: metadata.version,
    signature: metadata.signature,
    ...(altText ? { altText } : {}),
    isPrimary,
    sortOrder,
  }
  return request(`/products/${encodeURIComponent(productId)}/images`, {
    method: "POST",
    data: registration,
  })
}
