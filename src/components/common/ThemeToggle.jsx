import { FiMoon, FiSun } from "react-icons/fi"
import { useTheme } from "../../hooks/useTheme.js"

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === "dark"

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-pressed={isDark}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      title={`Switch to ${isDark ? "light" : "dark"} mode`}
      className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-slate-600 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
    >
      {isDark ? <FiSun aria-hidden className="h-5 w-5" /> : <FiMoon aria-hidden className="h-5 w-5" />}
    </button>
  )
}
