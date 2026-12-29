import { useState } from "react"
import { FiCheck, FiRotateCcw, FiSave } from "react-icons/fi"
import { DEFAULT_ADMIN_SETTINGS, getAdminSettings, saveAdminSettings } from "../../utils/admin/settings.js"

const FIELD_CLASS = "mt-1.5 min-h-10 w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-[var(--text)] outline-none focus:border-[var(--focus)] focus:ring-1 focus:ring-[var(--focus)]"

export default function Settings() {
  const [initialState] = useState(() => {
    try {
      return { settings: getAdminSettings(), error: "" }
    } catch (loadError) {
      return {
        settings: { ...DEFAULT_ADMIN_SETTINGS },
        error: loadError.message || "Could not load saved settings.",
      }
    }
  })
  const [settings, setSettings] = useState(initialState.settings)
  const [error, setError] = useState(initialState.error)
  const [notice, setNotice] = useState("")

  function update(key, value) {
    setSettings((current) => ({ ...current, [key]: value }))
    setError("")
    setNotice("")
  }

  function save(event) {
    event.preventDefault()
    try {
      saveAdminSettings(settings)
      setNotice("Settings saved in this browser.")
      setError("")
    } catch (saveError) {
      setError(saveError.message || "Could not save settings.")
    }
  }

  function reset() {
    setSettings({ ...DEFAULT_ADMIN_SETTINGS })
    setNotice("")
    setError("")
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--blue)]">Store configuration</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Storefront Settings</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">Manage the contact and announcement details used by the storefront.</p>
      </header>

      {error && <p role="alert" className="rounded-lg border border-[var(--danger-text)] bg-[var(--danger-bg)] px-4 py-3 text-sm text-[var(--danger-text)]">{error}</p>}
      {notice && <p role="status" className="rounded-lg border border-[var(--success-text)] bg-[var(--success-bg)] px-4 py-3 text-sm text-[var(--success-text)]"><FiCheck aria-hidden className="mr-1 inline" />{notice}</p>}

      <form onSubmit={save} className="space-y-5">
        <fieldset className="space-y-5">
          <section className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-6">
            <h2 className="font-bold">Contact details</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">These values are saved locally in this browser and do not update the public storefront.</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-semibold">WhatsApp order number
                <input value={settings.whatsappNumber} onChange={(event) => update("whatsappNumber", event.target.value)} className={FIELD_CLASS} autoComplete="tel" />
              </label>
              <label className="text-sm font-semibold">Call line
                <input value={settings.callLine} onChange={(event) => update("callLine", event.target.value)} className={FIELD_CLASS} autoComplete="tel" />
              </label>
            </div>
          </section>

          <section className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-6">
            <h2 className="font-bold">Social links</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-semibold">Instagram URL
                <input value={settings.instagram} onChange={(event) => update("instagram", event.target.value)} className={FIELD_CLASS} inputMode="url" />
              </label>
              <label className="text-sm font-semibold">X URL
                <input value={settings.x} onChange={(event) => update("x", event.target.value)} className={FIELD_CLASS} inputMode="url" />
              </label>
              <label className="text-sm font-semibold sm:col-span-2">TikTok URL
                <input value={settings.tiktok} onChange={(event) => update("tiktok", event.target.value)} className={FIELD_CLASS} inputMode="url" />
              </label>
            </div>
          </section>

          <section className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-6">
            <label className="block text-sm font-semibold">Store announcement
              <textarea value={settings.announcement} onChange={(event) => update("announcement", event.target.value)} rows={3} className={`${FIELD_CLASS} resize-y py-2`} />
            </label>
          </section>
        </fieldset>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button type="button" onClick={reset} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--muted)] hover:bg-[var(--surface-2)]">
            <FiRotateCcw aria-hidden /> Reset to defaults
          </button>
          <button type="submit" className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[var(--blue)] px-4 text-sm font-bold text-white hover:bg-[var(--blue)]">
            <FiSave aria-hidden /> Save settings
          </button>
        </div>
      </form>
    </div>
  )
}
