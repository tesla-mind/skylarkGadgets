import { CATEGORIES as STOREFRONT_CATEGORIES, formatNaira as formatStorefrontNaira } from "../../data/catalog.js"

export const CATEGORIES = STOREFRONT_CATEGORIES
export const CONDITIONS = ["Brand New", "Open Box", "UK Used"]
export const BADGES = ["POPULAR", "NEW IN", "SHORTLIST"]
export const SHOWCASE_SHELVES = ["Flagship Shelf", "Games Aisle", "Creator Corner", "Daily Edit"]

export function formatNaira(amount) {
  if (amount === null || amount === undefined || amount === "") return "—"
  return formatStorefrontNaira(amount)
}
