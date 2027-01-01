import { FiImage } from "react-icons/fi"

export function ProductArtwork({
  product,
  imageClassName = "h-full w-full object-contain",
  loading = "lazy",
}) {
  if (!product?.imageUrl) {
    return (
      <div
        role="img"
        aria-label={`${product?.name || "Product"} image unavailable`}
        className="grid h-full w-full place-items-center bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500"
      >
        <FiImage aria-hidden className="h-8 w-8" />
      </div>
    )
  }

  return <img src={product.imageUrl} alt={product.name} loading={loading} className={imageClassName} />
}
