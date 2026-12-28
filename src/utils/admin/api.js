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

function getRootCause(error) {
  let cause = error
  while (cause?.cause && cause.cause !== cause) cause = cause.cause
  return cause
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
    return response.data
  } catch (error) {
    if (error.response?.status === 401 && !isLogin) {
      clearSession(true)
      throw new Error("Session expired. Please sign in again.", { cause: error })
    }
    throw new Error(error.response?.data?.message || error.message || "Request failed.", { cause: error })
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

function normalizeProduct(product) {
  const images = Array.isArray(product.images)
    ? product.images.map((image) => typeof image === "string"
      ? image
      : image.url || image.secureUrl || image.secure_url || image.imageUrl || "")
      .filter(Boolean)
    : []
  const category = product.category && typeof product.category === "object"
    ? product.category.slug || product.category.id || product.category._id || ""
    : product.category || ""
  return {
    ...product,
    id: product.id || product._id,
    category,
    images,
    isActive: Boolean(product.isActive),
  }
}

export async function getProducts() {
  return asList(await request("/admin/products")).map(normalizeProduct)
}

export async function getCategories() {
  return asList(await request("/admin/categories")).map((category) => ({
    ...category,
    slug: category.slug || category.id || category._id || "",
    title: category.title || category.name || category.label || "",
  }))
}

export async function getBrands() {
  return asList(await request("/brands"))
}

export async function getAttributes() {
  return asList(await request("/attributes"))
}

export async function getLiveProducts() {
  return asList(await request("/admin/products", { params: { isActive: true } })).map(normalizeProduct)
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
  const productId = saved?.id || saved?._id || product.id
  if (!productId) throw new Error("The product response did not include an id.")
  if (categoryId) {
    await request(`/products/${encodeURIComponent(productId)}/categories`, {
      method: "PUT",
      data: { categoryIds: [categoryId] },
    })
  }
  return normalizeProduct(saved)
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
} = {}) {
  if (!productId) throw new Error("Save the product before uploading its images.")
  if (file.size > 10 * 1024 * 1024) throw new Error("Images must be 10 MiB or smaller.")
  if (typeof createImageBitmap !== "function") {
    throw new Error("Image dimension validation is not supported in this browser.")
  }
  const bitmap = await createImageBitmap(file)
  const validDimensions = bitmap.width <= 1600 && bitmap.height <= 1600
  bitmap.close()
  if (!validDimensions) throw new Error("Images must be no larger than 1600 × 1600 pixels.")

  const authorizationData = await request(
    `/products/${encodeURIComponent(productId)}/images/upload-authorizations`,
    { method: "POST", data: {} },
  )
  const authorization = authorizationData?.authorization
    || authorizationData?.data?.authorization
    || authorizationData?.data
    || authorizationData
  if (!authorization?.uploadUrl) throw new Error("The upload authorization did not include an upload URL.")

  const form = new FormData()
  const cloudinaryFields = authorization.params || authorization.uploadParams || authorization
  for (const [key, value] of Object.entries(cloudinaryFields)) {
    if (["uploadUrl", "authorizationId", "id", "params", "uploadParams"].includes(key) || value == null) continue
    if (typeof value !== "object") {
      const field = key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`)
      form.append(field, String(value))
    }
  }
  form.append("file", file)

  const { data: uploaded } = await axios.post(authorization.uploadUrl, form)
  const registration = {
    authorizationId: authorization.authorizationId || authorization.id || authorizationData?.authorizationId || authorizationData?.data?.authorizationId,
    publicId: uploaded?.public_id || authorization.publicId || authorization.public_id,
    version: uploaded?.version || authorization.version || cloudinaryFields.version,
    signature: uploaded?.signature || authorization.signature || cloudinaryFields.signature,
    altText,
    isPrimary,
    sortOrder,
  }
  if (!registration.authorizationId || !registration.publicId || !registration.version || !registration.signature) {
    throw new Error("The upload response is missing required image registration details.")
  }
  const imageData = await request(`/products/${encodeURIComponent(productId)}/images`, {
    method: "POST",
    data: registration,
  })
  const registeredImage = imageData?.image || imageData?.data?.image || imageData?.data || imageData
  const imageUrl = typeof registeredImage === "string"
    ? registeredImage
    : registeredImage?.url || registeredImage?.secureUrl || registeredImage?.secure_url || registeredImage?.imageUrl
  if (!imageUrl) throw new Error("The image registration response did not include an image URL.")
  return imageUrl
}
