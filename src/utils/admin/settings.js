import { siteContentMock } from "../../data/mocks/siteContent.mock.js"

const SETTINGS_KEY = "skylarks_admin_settings"

export const DEFAULT_ADMIN_SETTINGS = {
  whatsappNumber: "0903 008 4125",
  callLine: "0901 374 7768",
  announcement: siteContentMock.announcementText,
  instagram: siteContentMock.socialLinks.instagram,
  x: siteContentMock.socialLinks.x,
  tiktok: siteContentMock.socialLinks.tiktok,
}

export function getAdminSettings() {
  const stored = localStorage.getItem(SETTINGS_KEY)
  if (stored === null) return { ...DEFAULT_ADMIN_SETTINGS }

  let parsed
  try {
    parsed = JSON.parse(stored)
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error
    throw new Error("Saved store settings are invalid. Please reset them before continuing.", { cause: error })
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Saved store settings have an unexpected format.")
  }

  return { ...DEFAULT_ADMIN_SETTINGS, ...parsed }
}

export function saveAdminSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
}
