export function ProductArtwork({
  product,
  imageClassName = "h-full w-full object-contain",
  loading = "lazy",
}) {
  if (!product?.imageUrl) return null

  return <img src={product.imageUrl} alt={product.name} loading={loading} className={imageClassName} />
}
