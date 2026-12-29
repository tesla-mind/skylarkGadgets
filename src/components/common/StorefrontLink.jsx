import { Link as RouterLink } from "react-router-dom"

export function Link({ to, href, children, className = "", ...props }) {
  return <RouterLink to={to || href} className={`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] focus-visible:ring-offset-2 ${className}`} {...props}>{children}</RouterLink>
}
