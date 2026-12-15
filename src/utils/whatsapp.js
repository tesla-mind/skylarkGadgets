import { formatMoney } from './formatMoney.js'

export function buildWhatsAppMessage(lines, total) {
  const itemLines = lines.map((line) => `• ${line.qty} × ${line.product.name} [${line.swatch?.name || ''}, ${line.spec?.label || ''}] (${formatMoney(line.lineTotal)})`)
  return `Hello Skylark’s Place Gadgets, I’d like to order:\n${itemLines.join('\n')}\nTotal: ${formatMoney(total)}`
}
