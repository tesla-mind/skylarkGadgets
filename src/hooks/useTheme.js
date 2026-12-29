import { useLayoutEffect } from 'react'
import { useUiStore } from '../store/useUiStore.js'

export function useTheme() {
  const theme = useUiStore((state) => state.theme)
  useLayoutEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    const themeColor = document.querySelector('meta[name="theme-color"]')
    if (themeColor) themeColor.setAttribute('content', theme === 'dark' ? '#070d19' : '#ffffff')
  }, [theme])
  return theme
}
