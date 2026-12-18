export function Link({ to, href, children, className = "", ...props }) {
  return <a href={href || to} className={`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 ${className}`} {...props}>{children}</a>
}
