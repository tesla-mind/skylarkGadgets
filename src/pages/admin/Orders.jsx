import { FiPackage } from "react-icons/fi"

export default function Orders() {
  return (
    <section className="mx-auto max-w-2xl rounded-xl border border-[var(--line)] bg-[var(--surface)] px-5 py-12 text-center sm:px-8">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[var(--surface-2)] text-xl text-[var(--blue)]"><FiPackage aria-hidden /></span>
      <p className="mt-5 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--blue)]">Orders</p>
      <h1 className="mt-1 text-2xl font-bold tracking-tight">WhatsApp orders coming soon</h1>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--muted)]">
        Orders are currently completed directly with the customer on WhatsApp. This dashboard view will be available when order tracking is connected.
      </p>
    </section>
  )
}
