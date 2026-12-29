import { create } from 'zustand'

function getInitialTheme() {
  const savedTheme = document.documentElement.getAttribute('data-theme')
  if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export const useUiStore = create((set) => ({
  theme: getInitialTheme(),
  splashDismissed: false,
  setTheme: (theme) => {
    if (theme !== 'light' && theme !== 'dark') return
    window.localStorage.setItem('theme', theme)
    set({ theme })
  },
  dismissSplash: () => set({ splashDismissed: true }),
}))
