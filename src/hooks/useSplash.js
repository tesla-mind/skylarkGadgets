import { useEffect } from 'react'
import { useUiStore } from '../store/useUiStore.js'

export function useSplash() {
  const dismissed = useUiStore((state) => state.splashDismissed)
  const dismissSplash = useUiStore((state) => state.dismissSplash)
  useEffect(() => {
    if (dismissed) return undefined
    const timer = window.setTimeout(dismissSplash, 2100)
    return () => window.clearTimeout(timer)
  }, [dismissed, dismissSplash])
  return { dismissed, dismissSplash }
}
