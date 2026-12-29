import { FiMoon, FiSun } from "react-icons/fi"
import { useUiStore } from "../../store/useUiStore.js"

export default function ThemeToggle({ className = "" }) {
  const theme = useUiStore((state) => state.theme)
  const setTheme = useUiStore((state) => state.setTheme)
  const nextTheme = theme === "dark" ? "light" : "dark"

  return (
    <button
      type="button"
      onClick={() => setTheme(nextTheme)}
      aria-label={`Switch to ${nextTheme} mode`}
      aria-pressed={theme === "dark"}
      title={`Switch to ${nextTheme} mode`}
      className={`grid h-10 w-10 place-items-center rounded-full text-[var(--text)] transition hover:bg-[var(--surface-2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] motion-reduce:transition-none ${className}`}
    >
      {theme === "dark" ? <FiSun aria-hidden className="h-5 w-5" /> : <FiMoon aria-hidden className="h-5 w-5" />}
    </button>
  )
}
