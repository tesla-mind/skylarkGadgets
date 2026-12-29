import { Link } from "react-router-dom"

export default function NotFoundPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-24 text-center">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--blue)]">PAGE NOT FOUND</p>
      <h1 className="mt-4 text-4xl font-semibold tracking-[-0.02em]">That page wandered off.</h1>
      <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">Let’s get you back to the good stuff.</p>
      <Link to="/" className="mt-7 inline-flex rounded-lg bg-[var(--blue)] px-5 py-3 text-sm font-medium text-white">Back to home</Link>
    </main>
  )
}
