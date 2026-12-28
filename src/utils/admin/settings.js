export const DEFAULT_ADMIN_SETTINGS = {}

export function getAdminSettings() {
  return {}
}

export function saveAdminSettings() {
  throw new Error("Store settings are not available until the settings API is connected.")
}
