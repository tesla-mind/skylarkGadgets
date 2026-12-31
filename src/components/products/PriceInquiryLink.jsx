import PropTypes from "prop-types"
import { buildProductPriceInquiryUrl } from "../../utils/storefront/whatsapp.js"

export default function PriceInquiryLink({ product, className = "" }) {
  return (
    <a
      href={buildProductPriceInquiryUrl(product)}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center rounded-md bg-[#F5C518] px-2 py-1.5 text-center font-semibold text-[#0B1526] transition-colors hover:bg-[#e6b900] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C518] focus-visible:ring-offset-2 ${className}`}
    >
      Ask for price on WhatsApp
    </a>
  )
}

PriceInquiryLink.propTypes = {
  product: PropTypes.object.isRequired,
  className: PropTypes.string,
}
