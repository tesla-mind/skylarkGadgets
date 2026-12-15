import { useEffect } from 'react'
import { useUiStore } from '../store/useUiStore.js'

export function useTheme() {
  const theme = useUiStore((state) => state.theme)
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])
  return theme
}
