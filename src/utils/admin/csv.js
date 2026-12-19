export const CSV_HEADERS = [
  "name",
  "category",
  "condition",
  "price",
  "specifications",
  "description",
  "images",
  "status",
]

function escapeCsvCell(value) {
  const text = String(value ?? "")
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function stringifyCsv(rows) {
  return rows.map((row) => row.map(escapeCsvCell).join(",")).join("\r\n")
}

export function createCsvTemplate() {
  return stringifyCsv([
    CSV_HEADERS,
    [
      "iPhone 16 Pro Max 256GB",
      "phones",
      "Brand New",
      "1899000",
      "Storage: 256GB; Color: Natural Titanium",
      "Factory unlocked, clean battery health, original box included.",
      "/mock/assets/Phones/iphones/iPhone%2016%20Pro%20Max%20256GB.jpeg",
      "live",
    ],
  ])
}

export function parseCsv(source) {
  const rows = []
  let row = []
  let field = ""
  let quoted = false

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index]

    if (character === '"') {
      if (quoted && source[index + 1] === '"') {
        field += '"'
        index += 1
      } else {
        quoted = !quoted
      }
    } else if (character === "," && !quoted) {
      row.push(field)
      field = ""
    } else if ((character === "\n" || character === "\r") && !quoted) {
      if (character === "\r" && source[index + 1] === "\n") index += 1
      row.push(field)
      if (row.some((cell) => cell.trim() !== "")) rows.push(row)
      row = []
      field = ""
    } else {
      field += character
    }
  }

  if (quoted) throw new Error("The CSV has an unclosed quoted field.")
  if (field !== "" || row.length > 0) {
    row.push(field)
    if (row.some((cell) => cell.trim() !== "")) rows.push(row)
  }
  if (rows.length === 0) throw new Error("The CSV file is empty.")

  const headers = rows[0].map((header) => header.trim())
  const missingHeaders = CSV_HEADERS.filter((header) => !headers.includes(header))
  if (missingHeaders.length) throw new Error(`Missing CSV columns: ${missingHeaders.join(", ")}.`)

  return rows.slice(1).map((cells) => Object.fromEntries(
    headers.map((header, index) => [header, cells[index] ?? ""]),
  ))
}
