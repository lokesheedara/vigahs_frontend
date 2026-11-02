import { create } from "zustand"

interface CommandPaletteStore {
  open: boolean
  setOpen: (open: boolean) => void
  toggle: () => void
}

/** Open state of the ⌘K palette, shared by the shortcut, sidebar and top bar. */
export const useCommandPaletteStore = create<CommandPaletteStore>()((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
  toggle: () => set((state) => ({ open: !state.open })),
}))
