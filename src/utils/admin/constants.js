export function formatNaira(amount) {
  if (amount === null || amount === undefined || amount === "") return "—"
  if (!Number.isFinite(Number(amount))) return "—"
  return `₦${Number(amount).toLocaleString("en-NG")}`
}
