const ACCESSORY_KEYWORDS = [
  "case", "cover", "charger", "charging", "power bank", "powerbank", "cable",
  "adapter", "hub", "dongle", "stand", "mount", "strap", "band",
  "screen protector", "tempered glass", "dock", "tripod", "memory card",
  "sd card", "ssd", "flash drive", "controller skin", "sleeve", "bag",
  "pouch", "anker", "magsafe", "usb-c", "lightning",
]

const GAME_KEYWORDS = [
  "fc 24", "fc 25", "fc 26", "fifa", "efootball", "pes", "call of duty",
  "gta", "spider-man", "spiderman", "god of war", "elden ring", "zelda",
  "mario", "mortal kombat", "tekken", "nba 2k", "gran turismo", "last of us",
  "disc game", "video game", "edition game", "ps4 game", "ps5 game",
  "xbox game", "switch game", "game disc",
]

const CONSOLE_KEYWORDS = [
  "playstation", "ps5", "ps4", "ps3", "xbox", "nintendo switch", "steam deck",
  "rog ally", "console", "dualsense", "dualshock", "joy-con",
]

const WEARABLE_KEYWORDS = [
  "watch", "smartwatch", "apple watch", "galaxy watch", "garmin", "fitbit",
  "whoop", "band", "tracker", "oura", "ring",
]

const AUDIO_KEYWORDS = [
  "wh-1000", "wf-1000", "xm4", "xm5", "airpods", "earbuds", "earphone",
  "headphone", "headset", "speaker", "jbl", "charge 5", "flip", "boombox",
  "bose", "beats", "marshall", "soundbar", "nest mini", "homepod", "echo dot",
  "tws", "buds", "audio", "mic", "microphone",
]

const CAMERA_KEYWORDS = [
  "camera", "canon", "nikon", "fujifilm", "lumix", "sony alpha", "a7", "zv-",
  "gopro", "dji", "osmo", "insta360", "camcorder", "mirrorless", "dslr", "lens",
  "webcam",
]

const LAPTOP_KEYWORDS = [
  "macbook", "laptop", "notebook", "chromebook", "thinkpad", "ideapad",
  "zenbook", "vivobook", "xps", "inspiron", "pavilion", "spectre", "envy",
  "surface laptop", "rog", "legion", "omen", "acer", "asus", "dell", "hp",
  "lenovo", "ultrabook",
]

const PHONE_KEYWORDS = [
  "iphone", "galaxy s", "galaxy a", "galaxy z", "pixel", "redmi", "xiaomi",
  "poco", "oneplus", "tecno", "infinix", "itel", "oppo", "vivo", "realme",
  "nokia", "motorola", "huawei", "phone", "smartphone",
]

const CATEGORY_ALIASES = {
  uk: "phones",
  new: "phones",
  "uk-used-phones": "phones",
  "brand-new-phones": "phones",
  spk: "audio",
  "bluetooth-speakers": "audio",
  head: "audio",
  "professional-headsets": "audio",
  buds: "audio",
  "airpods-and-earbuds": "audio",
  watch: "wearables",
  smartwatches: "wearables",
  lap: "laptops",
  mifi: "accessories",
  chg: "accessories",
  "charging-accessories": "accessories",
  pb: "accessories",
  "power-banks": "accessories",
}

function normalizeWords(value) {
  return String(value || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ")
}

function hasKeyword(name, keywords) {
  const paddedName = ` ${name} `
  return keywords.some((keyword) => paddedName.includes(` ${normalizeWords(keyword)} `))
}

export function normalizeCategory(value) {
  const normalized = normalizeWords(value).replace(/\s+/g, "-")
  return CATEGORY_ALIASES[normalized] || normalized
}

export function categorizeByName(name) {
  const normalized = normalizeWords(name)

  if (hasKeyword(normalized, ACCESSORY_KEYWORDS)) return "accessories"
  if (hasKeyword(normalized, GAME_KEYWORDS)) return "games"
  if (hasKeyword(normalized, CONSOLE_KEYWORDS)) return "gaming-consoles"
  if (hasKeyword(normalized, WEARABLE_KEYWORDS)) return "wearables"
  if (/\b(?:wh|wf)\s*1000\s*xm[45]\b/.test(normalized) || hasKeyword(normalized, AUDIO_KEYWORDS)) return "audio"
  if (hasKeyword(normalized, CAMERA_KEYWORDS)) return "cameras"
  if (hasKeyword(normalized, LAPTOP_KEYWORDS)) return "laptops"
  if (/\bgalaxy\s+[saz]\s*\d/.test(normalized) || hasKeyword(normalized, PHONE_KEYWORDS)) return "phones"
  return null
}
