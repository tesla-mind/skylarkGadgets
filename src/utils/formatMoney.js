export function formatMoney(amount) {
  return `₦${Math.round(amount).toLocaleString('en-NG')}`
}
