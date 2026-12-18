import { useState } from "react";
import { adminLogin } from "./api";

export default function AdminLogin({ onSuccess }) {
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await adminLogin(password);
      onSuccess();
    } catch (err) {
      setError(err.message || "Sign in failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-full md:grid-cols-2">
      <section className="flex flex-col justify-between gap-10 bg-[#0028AC] p-8 md:p-14">
        <div className="text-2xl font-extrabold">Skylark's Place</div>
        <div>
          <h2 className="max-w-md text-3xl font-extrabold leading-tight md:text-4xl">
            Run your gadget store from one place.
          </h2>
          <p className="mt-4 max-w-sm text-[15px] font-medium">
            Upload stock, set prices and manage orders. Whatever you publish here is what shoppers see on the home page.
          </p>
        </div>
        <p className="flex items-center gap-2.5 text-sm font-medium">
          <span className="h-3 w-3 rounded-full bg-[#FB8B04]" aria-hidden="true" />
          Private area for store owners and staff
        </p>
      </section>
      <section className="flex items-center justify-center p-8">
        <form onSubmit={handleSubmit} className="w-full max-w-md" noValidate>
          <h1 className="text-3xl font-extrabold">
            Admin <span className="text-[#DDF94A]">sign in</span>
          </h1>
          <p className="mb-7 mt-2 text-sm font-medium text-[#9AA6C4]">
            Enter your admin password to continue.
          </p>
          <label htmlFor="admin-password" className="text-xs font-bold uppercase tracking-wider text-[#9AA6C4]">
            Password
          </label>
          <input
            id="admin-password"
            type={show ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            autoFocus
            placeholder="Enter your password"
            className="mt-2 min-h-[48px] w-full rounded-xl border border-[#2A3A60] bg-[#0A1124] px-3.5 text-sm font-medium text-white placeholder:text-[#9AA6C4] focus:outline-none focus:ring-2 focus:ring-[#DDF94A]"
          />
          <label htmlFor="show-password" className="mt-4 flex items-center gap-2.5 text-sm font-medium">
            <input
              id="show-password"
              type="checkbox"
              checked={show}
              onChange={(e) => setShow(e.target.checked)}
              className="h-5 w-5"
            />
            Show password
          </label>
          {error && (
            <p role="alert" className="mt-4 text-sm font-semibold text-[#FB8B04]">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy || !password}
            className="mt-6 min-h-[48px] w-full rounded-2xl bg-[#DDF94A] text-[15px] font-bold text-[#0E0F0F] focus:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-60"
          >
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </section>
    </div>
  );
}
