const normalizePath = (path) => String(path).replace(/\\/g, "/").replace(/^\.\/+/, "")

export function getMockImage(assetPath) {
  if (!assetPath) return null

  const encodedPath = normalizePath(assetPath)
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/")

  return `/mock/${encodedPath}`
}
