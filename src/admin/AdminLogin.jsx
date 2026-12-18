import { useState } from "react";
import { adminLogin } from "./api";

export default function AdminLogin({ onSuccess }) {
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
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
      <section className="order-2 flex flex-col justify-between gap-6 bg-[#0028AC] p-5 sm:gap-10 sm:p-8 md:order-1 md:p-14">
        <div className="text-2xl font-extrabold">Skylark's Place</div>
        <div>
          <h2 className="max-w-md text-2xl font-extrabold leading-tight md:text-3xl">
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
      <section className="order-1 flex items-center justify-center p-4 sm:p-8 md:order-2">
        <form onSubmit={handleSubmit} className="w-full max-w-md" noValidate>
          <h1 className="text-2xl font-extrabold md:text-3xl">
            Admin <span className="text-[#DDF94A]">sign in</span>
          </h1>
          <p className="mb-7 mt-2 text-sm font-medium text-[#9AA6C4]">
            Enter your admin password to continue.
          </p>
          <label htmlFor="admin-email" className="text-xs font-bold uppercase tracking-wider text-[#9AA6C4]">
            Email
          </label>
          <input
            id="admin-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            required
            placeholder="you@example.com"
            className="mt-2 min-h-[48px] w-full rounded-xl border border-[#2A3A60] bg-[#0A1124] px-3.5 text-sm font-medium text-white placeholder:text-[#9AA6C4] focus:outline-none focus:ring-2 focus:ring-[#DDF94A]"
          />
          <label htmlFor="admin-password" className="mt-5 text-xs font-bold uppercase tracking-wider text-[#9AA6C4]">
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
              className="h-11 w-11 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DDF94A]"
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
            disabled={busy || !password || !email}
            className="mt-6 min-h-[48px] w-full rounded-2xl bg-[#DDF94A] text-[15px] font-bold text-[#0E0F0F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DDF94A] disabled:opacity-60"
          >
            {busy ? "Signing in…" : "Sign in"}
          </button>
          <p className="mt-4 text-sm font-medium text-[#9AA6C4] md:text-[12px]">
            Email identifies the account. Access is controlled by the admin password.
          </p>
        </form>
      </section>
    </div>
  );
}
