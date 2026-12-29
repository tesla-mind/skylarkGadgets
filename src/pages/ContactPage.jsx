import { useState } from "react"
import { FaWhatsapp } from "react-icons/fa"
import { FiClock, FiMapPin, FiMail } from "react-icons/fi"
import { STORE_LOCATION } from "../data/catalog.js"
import { Link } from "../components/common/StorefrontLink.jsx"
import { buildWhatsAppInquiryUrl } from "../utils/storefront/whatsapp.js"

export default function ContactPage() {
  const [sent, setSent] = useState(false)
  const [form, setForm] = useState({ name: "", contact: "", message: "" })

  const submit = (event) => {
    event.preventDefault()
    const message = [
      "Hello SkyLarksPlace, I have an inquiry:",
      `Name: ${form.name.trim()}`,
      `Email / Phone: ${form.contact.trim()}`,
      `Message: ${form.message.trim()}`,
    ].join("\n")
    window.open(buildWhatsAppInquiryUrl(message), "_blank", "noopener,noreferrer")
    setSent(true)
  }

  return <main className="bg-[var(--surface)]">
    <section className="bg-[var(--brand-bg)] text-white"><div className="mx-auto max-w-[1280px] px-6 py-14 sm:px-10 lg:px-10"><p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--amber)]">HERE FOR YOU</p><h1 className="mt-3 text-4xl font-semibold leading-tight tracking-[-0.025em] sm:text-5xl">Let’s talk tech.</h1><p className="mt-4 max-w-xl text-sm font-normal leading-relaxed text-[var(--brand-muted)]">Questions, recommendations, or just saying hello? Our team is happy to help.</p></div></section>
    <div className="mx-auto grid max-w-[1280px] gap-10 px-6 py-12 sm:px-10 lg:grid-cols-[.8fr_1.2fr] lg:px-10">
      <section><h2 className="text-2xl font-semibold tracking-[-0.02em]">Reach out</h2><div className="mt-5 space-y-4">
        <a href={buildWhatsAppInquiryUrl("Hello SkyLarksPlace, I'd like to know more about your products.")} target="_blank" rel="noopener noreferrer" className="flex gap-4 rounded-2xl border border-[#25D366]/30 bg-[#F3FCF6] p-5 transition hover:border-[#25D366]"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#25D366] text-white"><FaWhatsapp aria-hidden /></span><span><strong className="text-sm font-semibold">Quick chat on WhatsApp</strong><span className="mt-1 block text-xs leading-relaxed text-[var(--muted)]">Ask us about a product or your order.</span></span></a>
        <div className="flex gap-4 rounded-2xl border border-[var(--line)] p-5"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--surface-2)] text-[var(--blue)]"><FiClock aria-hidden /></span><span><strong className="text-sm font-semibold">Store hours</strong><span className="mt-1 block text-xs leading-relaxed text-[var(--muted)]">Message us anytime; we’ll get back to you as soon as we can.</span></span></div>
        <div className="flex gap-4 rounded-2xl border border-[var(--line)] p-5"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--surface-2)] text-[var(--blue)]"><FiMapPin aria-hidden /></span><span><strong className="text-sm font-semibold">Location</strong><span className="mt-1 block text-xs leading-relaxed text-[var(--muted)]">{STORE_LOCATION} · delivery nationwide.</span></span></div>
        <div className="flex gap-4 rounded-2xl border border-[var(--line)] p-5"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--surface-2)] text-[var(--blue)]"><FiMail aria-hidden /></span><span><strong className="text-sm font-semibold">Email</strong><span className="mt-1 block text-xs leading-relaxed text-[var(--muted)]">Email support details coming soon.</span></span></div>
      </div></section>
      <section className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-5 sm:p-8"><h2 className="text-2xl font-semibold tracking-[-0.02em]">Send us a message</h2><p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">Your message opens in WhatsApp so we can reply directly.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block text-sm font-medium">Name<input required value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} autoComplete="name" className="mt-1.5 h-11 w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 text-sm font-normal outline-none focus:ring-2 focus:ring-[var(--focus)]" /></label>
          <label className="block text-sm font-medium">Email or phone<input required value={form.contact} onChange={(event) => setForm((current) => ({ ...current, contact: event.target.value }))} autoComplete="email" className="mt-1.5 h-11 w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 text-sm font-normal outline-none focus:ring-2 focus:ring-[var(--focus)]" /></label>
          <label className="block text-sm font-medium">Message<textarea required rows="5" value={form.message} onChange={(event) => setForm((current) => ({ ...current, message: event.target.value }))} className="mt-1.5 w-full resize-y rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm font-normal outline-none focus:ring-2 focus:ring-[var(--focus)]" /></label>
          <button type="submit" className="inline-flex min-h-12 items-center justify-center rounded-lg bg-[var(--blue)] px-6 text-sm font-medium text-white hover:bg-[var(--blue)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] focus-visible:ring-offset-2">Open WhatsApp message</button>
          {sent && <p role="status" className="text-sm text-[var(--success-text)]">Your WhatsApp message is ready to send.</p>}
        </form>
      </section>
    </div>
    <div className="bg-[var(--surface-2)] px-6 py-8 text-center text-sm text-[var(--muted)]">Looking for a little inspiration? <Link to="/shop" className="font-medium text-[var(--blue)]">Explore the collection →</Link></div>
  </main>
}
