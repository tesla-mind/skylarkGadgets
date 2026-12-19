const modules = import.meta.glob(
  "../../mocks/assets/**/*.{png,jpg,jpeg,webp,avif,svg,PNG,JPG,JPEG,WEBP,AVIF,SVG}",
  {
    eager: true,
    import: "default",
  },
)

const normalizePath = (path) => String(path).replace(/\\/g, "/").replace(/^\.\/+/, "")
const imageUrlsByPath = new Map()
const imageUrlsByFilename = new Map()

for (const [modulePath, url] of Object.entries(modules)) {
  const path = normalizePath(modulePath)
  const filename = path.split("/").pop()
  imageUrlsByPath.set(path, url)
  imageUrlsByPath.set(path.replace("../../mocks/", ""), url)
  imageUrlsByPath.set(path.replace("../../mocks/assets/", ""), url)

  const lowercaseFilename = filename.toLowerCase()
  imageUrlsByFilename.set(
    lowercaseFilename,
    imageUrlsByFilename.has(lowercaseFilename) ? null : url,
  )
}

export const mockImageFilenames = Object.keys(modules).map((path) => normalizePath(path).split("/").pop())

export function getMockImage(filenameOrSubpath) {
  if (!filenameOrSubpath) return null

  const path = normalizePath(filenameOrSubpath)
  const exactPathMatch = imageUrlsByPath.get(path)
  if (exactPathMatch) return exactPathMatch

  const filename = path.split("/").pop().toLowerCase()
  return imageUrlsByFilename.get(filename) || null
}
