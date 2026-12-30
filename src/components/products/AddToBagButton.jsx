import { useEffect, useRef, useState } from "react"
import PropTypes from "prop-types"

export default function AddToBagButton({ product, addItem, className, addedClassName = "", disabled = false }) {
  const [added, setAdded] = useState(false)
  const timeoutRef = useRef(null)

  useEffect(() => () => window.clearTimeout(timeoutRef.current), [])

  const handleClick = () => {
    addItem(product)
    setAdded(true)
    window.clearTimeout(timeoutRef.current)
    timeoutRef.current = window.setTimeout(() => {
      setAdded(false)
      timeoutRef.current = null
    }, 1800)
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      aria-label={added ? `${product.name} added to bag` : `Add ${product.name} to bag`}
      className={`${className} ${added ? addedClassName : ""} motion-reduce:transition-none`}
    >
      <span
        aria-hidden="true"
        className={`inline-block transition-transform duration-150 ease-out motion-reduce:transition-none ${added ? "scale-110 motion-reduce:scale-100" : "scale-100"}`}
      >
        {added ? "✓" : "+"}
      </span>
    </button>
  )
}

AddToBagButton.propTypes = {
  product: PropTypes.object.isRequired,
  addItem: PropTypes.func.isRequired,
  className: PropTypes.string.isRequired,
  addedClassName: PropTypes.string,
  disabled: PropTypes.bool,
}
