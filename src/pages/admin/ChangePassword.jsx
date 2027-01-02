import { useRef, useState } from "react"
import { FiEye, FiEyeOff } from "react-icons/fi"
import { changeAdminPassword } from "../../utils/admin/api.js"

const PASSWORD_FIELDS = [
  { name: "currentPassword", label: "Current Password", autocomplete: "current-password" },
  { name: "newPassword", label: "New Password", autocomplete: "new-password" },
  { name: "confirmPassword", label: "Confirm New Password", autocomplete: "new-password" },
]

export default function ChangePassword() {
  const formRef = useRef(null)
  const [visibleFields, setVisibleFields] = useState({})
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError("")
    setSuccess("")

    const formData = new FormData(event.currentTarget)
    const currentPassword = formData.get("currentPassword")
    const newPassword = formData.get("newPassword")
    const confirmPassword = formData.get("confirmPassword")

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Enter your current password and both new password fields.")
      return
    }
    if (newPassword.length < 8) {
      setError("Your new password must be at least 8 characters long.")
      return
    }
    if (newPassword === currentPassword) {
      setError("Your new password must be different from your current password.")
      return
    }
    if (newPassword !== confirmPassword) {
      setError("The new password and confirmation do not match.")
      return
    }

    setBusy(true)
    try {
      const message = await changeAdminPassword({ currentPassword, newPassword })
      formRef.current?.reset()
      setVisibleFields({})
      setSuccess(message)
    } catch (requestError) {
      setError(requestError.message || "Unable to change your password. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-xl items-center justify-center">
      <div
        className="max-h-[calc(100dvh-8rem)] w-full max-w-md overflow-y-auto rounded-2xl border p-4 shadow-sm sm:p-5"
        style={{ backgroundColor: "var(--surface)", borderColor: "var(--line)", color: "var(--text)" }}
      >
        <header className="mb-4 text-center">
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Change Password</h1>
          <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
            Choose a strong password of at least 8 characters.
          </p>
        </header>

        {success && (
          <p role="status" className="mb-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            {success}
          </p>
        )}
        {error && (
          <p role="alert" className="mb-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </p>
        )}

        <form ref={formRef} noValidate onSubmit={handleSubmit} className="space-y-3">
          {PASSWORD_FIELDS.map(({ name, label, autocomplete }) => {
            const visible = Boolean(visibleFields[name])
            return (
              <div key={name}>
                <label htmlFor={`admin-${name}`} className="mb-1 block text-sm font-semibold">
                  {label}
                </label>
                <div className="relative">
                  <input
                    id={`admin-${name}`}
                    name={name}
                    type={visible ? "text" : "password"}
                    autoComplete={autocomplete}
                    required
                    disabled={busy}
                    className="h-10 w-full rounded-lg border bg-transparent px-3 pr-12 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60"
                    style={{ borderColor: "var(--line)", color: "var(--text)" }}
                  />
                  <button
                    type="button"
                    onClick={() => setVisibleFields((fields) => ({ ...fields, [name]: !fields[name] }))}
                    aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
                    aria-pressed={visible}
                    disabled={busy}
                    className="absolute inset-y-0 right-1 grid w-10 place-items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-60"
                    style={{ color: "var(--muted)" }}
                  >
                    {visible ? <FiEyeOff aria-hidden /> : <FiEye aria-hidden />}
                  </button>
                </div>
              </div>
            )
          })}

          <button
            type="submit"
            disabled={busy}
            className="flex min-h-10 w-full items-center justify-center rounded-lg bg-[#1456F0] px-4 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {busy ? "Changing password…" : "Change Password"}
          </button>
        </form>
      </div>
    </section>
  )
}
