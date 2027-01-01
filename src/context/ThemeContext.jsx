import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from "react"
import { THEME_STORAGE_KEY, ThemeContext } from "./themeContext.js"

const LEGACY_THEME_STORAGE_KEY = "skylark_theme"
const THEME_MODES = ["light", "dark", "system"]

function isThemeMode(value) {
  return THEME_MODES.includes(value)
}

function readStoredThemeMode() {
  try {
    const storedMode = window.localStorage.getItem(THEME_STORAGE_KEY)
    if (isThemeMode(storedMode)) return storedMode

    const legacyMode = window.localStorage.getItem(LEGACY_THEME_STORAGE_KEY)
    if (legacyMode === "light" || legacyMode === "dark") return legacyMode
  } catch {
    return "system"
  }

  return "system"
}

function getSystemTheme() {
  const mediaQuery = window.matchMedia?.("(prefers-color-scheme: dark)")
  return mediaQuery?.matches ? "dark" : "light"
}

function applyTheme(theme) {
  const root = document.documentElement
  root.dataset.theme = theme
  root.classList.toggle("dark", theme === "dark")
  root.style.colorScheme = theme

  const themeColor = document.querySelector('meta[name="theme-color"]')
  if (themeColor) themeColor.setAttribute("content", theme === "dark" ? "#070d19" : "#f6f8fc")
}

export function ThemeProvider({ children }) {
  const [themeMode, setThemeModeState] = useState(readStoredThemeMode)
  const [systemTheme, setSystemTheme] = useState(getSystemTheme)
  const [themeOverride, setThemeOverrideState] = useState(null)

  const setThemeMode = useCallback((nextMode) => {
    if (!isThemeMode(nextMode)) return
    setThemeModeState(nextMode)
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextMode)
    } catch {
      // Theme selection still works for this page when storage is unavailable.
    }
  }, [])
  const setThemeOverride = useCallback((nextTheme) => {
    if (nextTheme === null || nextTheme === "light" || nextTheme === "dark") {
      setThemeOverrideState(nextTheme)
    }
  }, [])

  const resolvedTheme = themeMode === "system" ? systemTheme : themeMode
  const displayedTheme = themeOverride ?? resolvedTheme

  useLayoutEffect(() => {
    applyTheme(displayedTheme)
  }, [displayedTheme])

  useEffect(() => {
    const mediaQuery = window.matchMedia?.("(prefers-color-scheme: dark)")
    if (!mediaQuery) return undefined

    const handleChange = (event) => setSystemTheme(event.matches ? "dark" : "light")
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", handleChange)
      return () => mediaQuery.removeEventListener("change", handleChange)
    }

    mediaQuery.addListener(handleChange)
    return () => mediaQuery.removeListener(handleChange)
  }, [])

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key !== THEME_STORAGE_KEY && event.key !== null) return
      setThemeModeState(isThemeMode(event.newValue) ? event.newValue : "system")
    }

    window.addEventListener("storage", handleStorage)
    return () => window.removeEventListener("storage", handleStorage)
  }, [])

  const value = useMemo(
    () => ({ themeMode, resolvedTheme, setThemeMode, setThemeOverride }),
    [themeMode, resolvedTheme, setThemeMode, setThemeOverride],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
