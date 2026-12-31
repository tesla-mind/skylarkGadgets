const MAX_IMAGE_COUNT = 4
const MAX_IMAGE_SIZE = 10 * 1024 * 1024
const MAX_PRODUCT_SIZE = 64 * 1024
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"])

export async function createProductWithImages(apiClient, productPayload, files, primaryIndex = 0) {
  const selectedFiles = Array.from(files || [])
  if (selectedFiles.length < 1 || selectedFiles.length > MAX_IMAGE_COUNT) {
    throw new Error("Choose between 1 and 4 product images.")
  }
  if (!Number.isInteger(primaryIndex) || primaryIndex < 0 || primaryIndex >= selectedFiles.length) {
    throw new Error("Choose a valid primary image.")
  }

  for (const file of selectedFiles) {
    if (!file?.size) {
      throw new Error(`${file?.name || "Each image"} must not be empty.`)
    }
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      throw new Error(`${file.name || "Each image"} must be JPEG, PNG, or WEBP.`)
    }
    if (file.size > MAX_IMAGE_SIZE) {
      throw new Error(`${file.name || "Each image"} must be 10 MiB or smaller.`)
    }
  }

  const serializedProduct = JSON.stringify({ ...productPayload, primaryIndex })
  if (new TextEncoder().encode(serializedProduct).byteLength > MAX_PRODUCT_SIZE) {
    throw new Error("Product details exceed the 64 KiB upload limit.")
  }

  const formData = new FormData()
  formData.append("product", serializedProduct)
  selectedFiles.forEach((file) => formData.append("images", file))

  const response = await apiClient.post("/products/with-images", formData)
  return response.data?.data ?? response.data
}
