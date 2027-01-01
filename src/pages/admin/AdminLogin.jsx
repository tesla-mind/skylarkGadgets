import { useState } from "react";
import { adminLogin } from "../../utils/admin/api.js";
import ThemeToggle from "../../components/common/ThemeToggle.jsx"


function Icon({ name, size = 20, className = "" }) {
  const icons = {
    cart: (
      <>
        <path d="M3 4h2l2.2 11.1a2 2 0 0 0 2 1.6h8.5a2 2 0 0 0 1.9-1.4L22 8H6" />
        <circle cx="10" cy="20" r="1.25" />
        <circle cx="18" cy="20" r="1.25" />
        <path d="M9 11h9M10 8l1 6m5-6-1 6" />
      </>
    ),
    shield: (
      <>
        <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
        <rect x="9" y="10" width="6" height="5" rx="1" />
        <path d="M10.5 10V8.5a1.5 1.5 0 0 1 3 0V10" />
      </>
    ),
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </>
    ),
    lock: (
      <>
        <rect x="4" y="10" width="16" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" />
      </>
    ),
    eye: (
      <>
        <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" />
        <circle cx="12" cy="12" r="2.5" />
      </>
    ),
    eyeOff: (
      <>
        <path d="m3 3 18 18M10.6 6.2A10.7 10.7 0 0 1 12 6c6.5 0 10 6 10 6a15 15 0 0 1-3.1 3.6M6.2 6.8C3.5 8.5 2 12 2 12s3.5 6 10 6c1 0 2-.2 2.8-.5" />
        <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
      </>
    ),
    chart: (
      <>
        <path d="M4 20V10m6 10V4m6 16v-7m6 7H2" />
        <path d="m3 8 5-4 5 5 7-6" />
      </>
    ),
    settings: (
      <>
        <path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" />
        <path d="m19.4 15 .1.1 1.4 1.1-1.5 2.6-1.7-.7a8 8 0 0 1-1.6.9l-.3 1.8h-3l-.3-1.8a8 8 0 0 1-1.6-.9l-1.7.7-1.5-2.6 1.4-1.1a7 7 0 0 1 0-1.9l-1.4-1.1 1.5-2.6 1.7.7a8 8 0 0 1 1.6-.9l.3-1.8h3l.3 1.8a8 8 0 0 1 1.6.9l1.7-.7 1.5 2.6-1.4 1.1a7 7 0 0 1 0 1.8Z" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icons[name]}
    </svg>
  );
}

function Brand() {
  return (
    <div className="relative z-[2] inline-flex w-fit items-center gap-3 text-[var(--text)]">
     
      <span className="flex flex-col leading-[1.2]">
       <img src="/SkylarkLogo2.svg" alt="logo" className=" h-[60px] w-[210px] mr-[100px]" />
      </span>
    </div>
  );
}

function GadgetIllustration() {
  return (
    <div
      className="absolute inset-x-0 bottom-[1%] mx-auto h-[min(52vh,455px)] w-[min(100%,760px)] text-[var(--blue)] md:h-[min(48vh,390px)] xl:h-[min(52vh,455px)]"
      aria-hidden="true"
    >
      <svg className="block h-full w-full overflow-visible" viewBox="0 0 760 430" role="presentation">
        <defs>
          <linearGradient id="laptop-shell" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#F3F7FB" />
            <stop offset=".48" stopColor="#DCE8F3" />
            <stop offset="1" stopColor="#5B7FA3" />
          </linearGradient>
          <linearGradient id="laptop-screen" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#F3F7FB" />
            <stop offset=".45" stopColor="#5B7FA3" />
            <stop offset="1" stopColor="#286090" />
          </linearGradient>
          <linearGradient id="phone-screen" x1=".15" x2=".85" y1="0" y2="1">
            <stop offset="0" stopColor="#DCE8F3" />
            <stop offset=".42" stopColor="#5B7FA3" />
            <stop offset="1" stopColor="#174A7E" />
          </linearGradient>
          <linearGradient id="metal" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset=".5" stopColor="#DCE8F3" />
            <stop offset="1" stopColor="#5B7FA3" />
          </linearGradient>
          <linearGradient id="podium" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#F3F7FB" />
            <stop offset=".25" stopColor="#5B7FA3" />
            <stop offset=".55" stopColor="#286090" />
            <stop offset="1" stopColor="#174A7E" />
          </linearGradient>
          <linearGradient id="strap" x1="0" x2="1">
            <stop stopColor="#102D4F" />
            <stop offset=".48" stopColor="#286090" />
            <stop offset="1" stopColor="#102D4F" />
          </linearGradient>
          <filter id="device-shadow" x="-30%" y="-30%" width="160%" height="180%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="9" />
            <feOffset dy="12" />
            <feComponentTransfer>
              <feFuncA type="linear" slope=".2" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <ellipse cx="386" cy="392" rx="306" ry="25" fill="#286090" opacity=".14" />
        <path d="M80 355c50-13 117-18 205-18h202c78 0 140 7 192 20l-30 20c-43 11-95 16-162 16H216c-62 0-113-5-151-15Z" fill="url(#podium)" filter="url(#device-shadow)" />
        <path d="M81 355c54-12 121-17 204-17h200c78 0 141 6 194 17" fill="none" stroke="#FFFFFF" strokeWidth="4" opacity=".9" />
        <path d="M112 380c79 8 173 11 274 11 96 0 184-4 256-12" fill="none" stroke="#DCE8F3" strokeWidth="2" opacity=".8" />

        <g filter="url(#device-shadow)" transform="translate(331 112) rotate(5 143 122)">
          <rect x="10" y="0" width="280" height="202" rx="17" fill="#102D4F" />
          <rect x="16" y="7" width="268" height="186" rx="12" fill="url(#laptop-screen)" />
          <path d="M16 150c54-42 94-30 143-75 38-35 77-39 125-19v125H16Z" fill="#F3F7FB" opacity=".38" />
          <path d="M16 169c66-42 113-13 173-49 37-22 66-29 95-26v99H16Z" fill="#FFFFFF" opacity=".26" />
          <path d="m0 201 300 1 49 30c5 3 3 9-4 10l-278 15c-10 1-16-2-22-8L-5 210c-4-4-1-9 5-9Z" fill="url(#laptop-shell)" stroke="#5B7FA3" strokeWidth="2" />
          <path d="m109 207 90 1 17 20-125 2Z" fill="#DCE8F3" opacity=".8" />
          <path d="M34 215h41" stroke="#FFFFFF" strokeWidth="2" opacity=".75" />
        </g>

        <g filter="url(#device-shadow)" transform="translate(130 83) rotate(-5 67 145)">
          <rect x="0" y="0" width="136" height="277" rx="29" fill="#102D4F" stroke="#5B7FA3" strokeWidth="3" />
          <rect x="7" y="8" width="122" height="261" rx="23" fill="url(#phone-screen)" />
          <circle cx="104" cy="47" r="72" fill="#DCE8F3" opacity=".2" />
          <path d="M7 187c40-47 79-49 122-103v162c0 13-10 23-23 23H30c-13 0-23-10-23-23Z" fill="#286090" opacity=".4" />
          <rect x="47" y="13" width="43" height="11" rx="6" fill="#102D4F" />
          <circle cx="96" cy="18.5" r="2.5" fill="#286090" />
          <path d="M10 72c3-29 13-44 30-55" fill="none" stroke="#F3F7FB" strokeWidth="2" opacity=".58" />
          <rect x="3" y="91" width="3" height="34" rx="2" fill="#DCE8F3" />
        </g>

        <g filter="url(#device-shadow)" transform="translate(270 196)">
          <path d="M34 0c-13 0-22 10-22 24v45h26V25c0-5 3-8 7-8s7 3 7 8v44h27V24C79 10 69 0 56 0Z" fill="url(#strap)" />
          <path d="M34 192c-13 0-22-10-22-24v-44h26v44c0 5 3 8 7 8s7-3 7-8v-44h27v44c0 14-10 24-23 24Z" fill="url(#strap)" />
          <rect x="8" y="55" width="87" height="100" rx="24" fill="url(#metal)" stroke="#5B7FA3" strokeWidth="3" />
          <rect x="15" y="62" width="73" height="86" rx="19" fill="#102D4F" />
          <circle cx="51.5" cy="105" r="29" fill="#102D4F" stroke="#5B7FA3" strokeWidth="2" />
          <path d="M51.5 82v24l15 10" fill="none" stroke="#F3F7FB" strokeWidth="3" strokeLinecap="round" />
          <circle cx="51.5" cy="105" r="3" fill="#5B7FA3" />
          <path d="M27 67c8-5 17-6 25-6" fill="none" stroke="#FFFFFF" strokeWidth="2" opacity=".8" />
        </g>

        <g filter="url(#device-shadow)" transform="translate(91 278)">
          <rect x="0" y="18" width="114" height="73" rx="25" fill="url(#metal)" stroke="#5B7FA3" strokeWidth="2" />
          <path d="M1 43c29 13 83 13 112 0" fill="none" stroke="#DCE8F3" strokeWidth="2" />
          <rect x="11" y="47" width="92" height="39" rx="16" fill="#F3F7FB" />
          <path d="M38 31c0-14 8-24 16-24s12 7 12 17v19H53V26c0-4-1-6-3-6s-4 4-4 11v17H38Z" fill="#FFFFFF" stroke="#DCE8F3" strokeWidth="2" />
          <path d="M69 32c0-12 6-21 13-21s11 7 11 16v18H80V28c0-4-1-6-3-6s-3 4-3 10v13H69Z" fill="#FFFFFF" stroke="#DCE8F3" strokeWidth="2" />
          <circle cx="53" cy="41" r="2" fill="#5B7FA3" />
          <circle cx="80" cy="41" r="2" fill="#5B7FA3" />
        </g>
      </svg>
      <span className="absolute right-[11%] top-[29%] grid h-[54px] w-[54px] place-items-center rounded-full border border-white/[0.92] bg-[var(--surface)] text-[var(--blue)] shadow-[0_10px_24px_rgba(16,45,79,0.12)] backdrop-blur-[8px]">
        <Icon name="cart" size={23} />
      </span>
      <span className="absolute right-[31%] top-[42%] grid h-[60px] w-[60px] place-items-center rounded-full border border-white/[0.92] bg-[var(--surface)] text-[var(--blue)] shadow-[0_10px_24px_rgba(16,45,79,0.12)] backdrop-blur-[8px]">
        <Icon name="chart" size={23} />
      </span>
      <span className="absolute right-[5%] top-[51%] grid h-[50px] w-[50px] place-items-center rounded-full border border-white/[0.92] bg-[var(--surface)] text-[var(--blue)] shadow-[0_10px_24px_rgba(16,45,79,0.12)] backdrop-blur-[8px]">
        <Icon name="settings" size={22} />
      </span>
    </div>
  );
}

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
      await adminLogin(email, password);
      onSuccess();
    } catch (err) {
      setError(err.message || "Sign in failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="admin-login isolate flex min-h-dvh w-full flex-col overflow-x-hidden bg-[radial-gradient(ellipse_at_90%_0%,rgb(0, 102, 204),transparent_38%),linear-gradient(160deg,#F3F7FB,#DCE8F3)] font-admin text-[var(--text)] antialiased md:grid md:h-dvh md:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)] md:overflow-hidden md:bg-[var(--surface-2)]">
      <ThemeToggle className="absolute right-4 top-4 z-20 rounded-full border border-[var(--line)] bg-[var(--surface)] shadow-sm" />
      <section
        className="relative isolate z-0 hidden h-full min-h-0 min-w-0 flex-col overflow-hidden bg-[radial-gradient(ellipse_at_92%_9%,rgba(91,127,163,0.28),transparent_38%),radial-gradient(ellipse_at_16%_83%,rgba(220,232,243,0.75),transparent_45%),linear-gradient(140deg,#FFFFFF_0%,#F3F7FB_52%,#DCE8F3_100%)] p-[clamp(32px,5vw,72px)] before:pointer-events-none before:absolute before:-right-[24%] before:-top-[30%] before:z-[-1] before:h-[78%] before:w-[78%] before:rounded-full before:border before:border-[rgba(40,96,144,0.13)] before:shadow-[0_0_0_34px_rgba(40,96,144,0.035),0_0_0_78px_rgba(40,96,144,0.025)] before:content-[''] after:pointer-events-none after:absolute after:-bottom-[34%] after:-left-[16%] after:-right-[12%] after:h-[49%] after:rotate-[-8deg] after:rounded-[50%_50%_0_0] after:bg-[linear-gradient(145deg,rgba(91,127,163,0.2),rgba(16,45,79,0.08))] after:content-[''] md:flex md:p-[34px] lg:p-[clamp(32px,5vw,72px)]"
        aria-label="Skylark's Place"
      >
        <Brand />
        <div className="relative z-10 mt-[clamp(58px,11vh,112px)] max-w-[520px] md:mt-[1vh] xl:mt-[11px]">
          <h2 className=" text-[clamp(40px,4.2vw,62px)] font-semibold leading-[1.04] tracking-[-0.055em] text-[var(--text)] md:text-[clamp(38px,4.6vw,50px)] xl:text-[clamp(40px,4.2vw,62px)]">
            Manage Your Store
            <br />
            with <span>Ease</span>
          </h2>
          <p className="mt-5 max-w-[390px] text-[clamp(15px,1.35vw,18px)] font-normal leading-[1.65] text-[var(--muted)] md:mt-3 md:text-[15px] xl:mt-5 xl:text-[clamp(15px,1.35vw,18px)]">
            Upload products, manage orders, and grow your business.
          </p>
        </div>
        <GadgetIllustration />
      </section>

      <section
        className="relative flex min-h-dvh w-full flex-1 flex-col items-center justify-center bg-transparent px-4 py-4 sm:px-6 sm:py-8 md:h-full md:min-h-0 md:flex-none md:px-[clamp(28px,4vw,64px)] md:py-[clamp(28px,4vw,64px)] md:bg-[radial-gradient(ellipse_at_90%_5%,rgba(220,232,243,0.45),transparent_34%),linear-gradient(155deg,#FFFFFF_0%,#F3F7FB_100%)] lg:p-[clamp(28px,4vw,64px)]"
        aria-label="Administrator sign in"
      >
        <form onSubmit={handleSubmit} className="w-full max-w-[420px] rounded-[25px] border border-[var(--line)] bg-[var(--surface)] px-6 py-5 sm:px-8 sm:py-8 md:max-w-[400px] md:rounded-[28px] md:px-[clamp(28px,3.2vw,44px)] md:py-[clamp(34px,3.6vw,48px)]">
          <header className="mb-5 text-center sm:mb-8">
            <div className="mx-auto mb-2 grid h-14 w-14 place-items-center rounded-[20px] border border-[var(--line)]  sm:mb-4 sm:h-[72px] sm:w-[72px] md:mb-[15px] md:h-[78px] md:w-[78px] md:rounded-3xl">
             <img src="/skylarkLogo.svg" alt="logo" className="h-[30px] w-[120px] lg:h-[61px] lg:w-[160px]" />
            </div>
            <h1 className="m-0 text-[28px] font-semibold leading-[1.18] tracking-[-0.045em] text-[var(--text)] sm:text-[30px] md:text-[clamp(27px,2.4vw,32px)]">
              Admin <span>Sign In</span>
            </h1>
            <p className="mt-2 text-[13px] font-normal leading-[1.5] text-[var(--muted)] md:mt-2 md:text-sm">
              Enter your admin credentials to continue
            </p>
          </header>

          <div>
            <label htmlFor="admin-email" className="flex min-h-[22px] items-center gap-2 text-sm font-semibold text-[var(--text)]">
              <Icon name="mail" size={18} />
              Email
            </label>
            <div className="relative mt-[7px]">
              <Icon name="mail" size={19} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                required
                placeholder="you@example.com"
                className="block h-[54px] w-full rounded-full border border-[var(--line)] bg-[var(--surface-input)] py-0 pl-[47px] pr-[47px] font-[inherit] text-sm text-[var(--text)] outline-none placeholder:text-[var(--muted)] focus:border-[var(--focus)] focus:bg-[var(--surface)] focus:shadow-[0_0_0_4px_rgba(40,96,144,0.13)]"
              />
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="admin-password" className="flex min-h-[22px] items-center gap-2 text-sm font-semibold text-[var(--text)]">
              <Icon name="lock" size={18} />
              Password
            </label>
            <div className="relative mt-[7px]">
              <Icon name="lock" size={19} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
              <input
                id="admin-password"
                type={show ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                autoFocus
                required
                placeholder="Enter your password"
                className="block h-[54px] w-full rounded-full border border-[var(--line)] bg-[var(--surface-input)] py-0 pl-[47px] pr-[47px] font-[inherit] text-sm text-[var(--text)] outline-none placeholder:text-[var(--muted)] focus:border-[var(--focus)] focus:bg-[var(--surface)] focus:shadow-[0_0_0_4px_rgba(40,96,144,0.13)]"
              />
              <button
                type="button"
                className="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-transparent text-[var(--muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] focus-visible:ring-offset-2 cursor-pointer"
                onClick={() => setShow((visible) => !visible)}
                aria-label={show ? "Hide password" : "Reveal password"}
                aria-pressed={show}
              >
                <Icon name={show ? "eyeOff" : "eye"} size={19} />
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="mt-1 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-[13px] py-[10px] text-[13px] font-medium leading-[1.45] text-[var(--blue)]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy || !password || !email}
            className="mt-4 flex min-h-[56px] w-full items-center justify-center rounded-full border-0 bg-[var(--blue)] text-[15px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] focus-visible:ring-offset-2"
          >
            {busy ? "Signing in…" : "Sign In"}
          </button>

          <div className="mt-4 flex items-center gap-3 text-center text-xs font-medium leading-[1.4] text-[var(--muted)] before:h-px before:flex-1 before:bg-[var(--line)] before:content-[''] after:h-px after:flex-1 after:bg-[var(--line)] after:content-['']">
            <span className="whitespace-nowrap">Secure access for administrators</span>
          </div>

          <footer className="mt-3 flex items-center justify-center gap-[9px] text-xs font-medium text-[var(--muted)]">
            <Icon name="shield" size={20} />
            <span>Skylark's Place © {new Date().getFullYear()}</span>
          </footer>
        </form>
      </section>
    </main>
  );
}
