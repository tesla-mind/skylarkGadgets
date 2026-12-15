import { create } from 'zustand'

export const useInspectStore = create((set) => ({
  open: false,
  productId: null,
  colorId: null,
  specId: null,
  contextView: false,
  added: false,
  openInspect: (productId, colorId = null) => set({ open: true, productId, colorId, specId: null, contextView: false, added: false }),
  setColor: (colorId) => set({ colorId, added: false }),
  setSpec: (specId) => set({ specId, added: false }),
  toggleContextView: () => set((state) => ({ contextView: !state.contextView })),
  setAdded: (added) => set({ added }),
  close: () => set({ open: false, contextView: false, added: false }),
}))
