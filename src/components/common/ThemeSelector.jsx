import { useTheme } from "../../hooks/useTheme.js"

export default function ThemeSelector({ className = "" }) {
  const { themeMode, setThemeMode } = useTheme()

  return (
    <select
      aria-label="Theme"
      value={themeMode}
      onChange={(event) => setThemeMode(event.target.value)}
      className={`h-9 shrink-0 rounded-lg border px-2 text-xs font-semibold outline-none transition focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${className}`}
      style={{ backgroundColor: "var(--surface)", borderColor: "var(--line)", color: "var(--text)" }}
    >
      <option value="system">System</option>
      <option value="light">Light</option>
      <option value="dark">Dark</option>
    </select>
  )
}
