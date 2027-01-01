import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from "react"
import { THEME_STORAGE_KEY, ThemeContext } from "./themeContext.js"

function isTheme(value) {
  return value === "light" || value === "dark"
}

function readStoredTheme() {
  try {
    const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY)
    if (isTheme(storedTheme)) return storedTheme
  } catch {
    return "dark"
  }
  return "dark"
}

function applyTheme(theme) {
  const root = document.documentElement
  root.dataset.theme = theme
  root.classList.toggle("dark", theme === "dark")
  const themeColor = document.querySelector('meta[name="theme-color"]')
  if (themeColor) themeColor.setAttribute("content", theme === "dark" ? "#080e1a" : "#ffffff")
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(readStoredTheme)

  const setTheme = useCallback((nextTheme) => {
    if (!isTheme(nextTheme)) throw new TypeError('Theme must be "light" or "dark".')
    setThemeState(nextTheme)
  }, [])

  const toggleTheme = useCallback(() => {
    setThemeState((currentTheme) => currentTheme === "dark" ? "light" : "dark")
  }, [])

  useLayoutEffect(() => {
    applyTheme(theme)
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // Theme remains active for this page even when storage is unavailable.
    }
  }, [theme])

  useEffect(() => {
    function syncTheme(event) {
      if (event.key !== THEME_STORAGE_KEY && event.key !== null) return
      const nextTheme = isTheme(event.newValue) ? event.newValue : "dark"
      applyTheme(nextTheme)
      setThemeState(nextTheme)
    }
    window.addEventListener("storage", syncTheme)
    return () => window.removeEventListener("storage", syncTheme)
  }, [])

  const value = useMemo(() => ({ theme, setTheme, toggleTheme }), [theme, setTheme, toggleTheme])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

