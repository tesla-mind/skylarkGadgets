export function unavailablePromoResult(code = "") {
  return {
    valid: false,
    unavailable: true,
    percent: 0,
    message: "Promotions are not available yet.",
    code: code.trim().toUpperCase(),
  }
}
