import { create } from 'zustand'

export const useUiStore = create((set) => ({
  theme: 'dark',
  splashDismissed: false,
  setTheme: (theme) => set({ theme }),
  dismissSplash: () => set({ splashDismissed: true }),
}))
