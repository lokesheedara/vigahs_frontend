"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { XIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { useBranchScope } from "@/src/hooks/use-branch-scope"
import { CommandPalette } from "./command-palette/command-palette"
import { usePaletteShortcut } from "./command-palette/use-mod-key"
import { ConsoleSidebar } from "./console-sidebar"
import { ConsoleTopbar } from "./topbar/console-topbar"
import { ROUND_BUTTON } from "./topbar/round-button"
import { CONSOLE_THEME_CLASS, useConsoleTheme } from "./use-console-theme"
import { VIEW_AS_BAR_HEIGHT, ViewAsBar } from "./view-as-bar"

const COLLAPSE_KEY = "vigahs-sidebar-collapsed"

/** Sidebar panel width and the matching left offset of the content column. */
const LAYOUT = {
  expanded: { sidebar: "w-64", content: "lg:pl-[17.5rem]" },
  rail: { sidebar: "w-[4.75rem]", content: "lg:pl-[6.25rem]" },
} as const

function readCollapsed(): boolean {
  try {
    return localStorage.getItem(COLLAPSE_KEY) === "1"
  } catch {
    return false
  }
}

/** Rail preference, restored after hydration so server and client agree. */
function useSidebarCollapsed() {
  const [collapsed, setCollapsed] = React.useState(false)

  React.useEffect(() => {
    if (readCollapsed()) setCollapsed(true) // eslint-disable-line react-hooks/set-state-in-effect -- one-time read of browser storage
  }, [])

  const toggle = () => {
    setCollapsed((value) => {
      try {
        localStorage.setItem(COLLAPSE_KEY, value ? "0" : "1")
      } catch {
        // Storage unavailable (private mode); the preference just won't stick.
      }
      return !value
    })
  }

  return [collapsed, toggle] as const
}

/**
 * Console shell in the light "clean dashboard" style: a floating white
 * sidebar panel inset from the page edge (collapsible to an icon rail; a
 * drawer on small screens) beside a floating top bar, over a pale tinted
 * field. While a root admin views as a branch, a slim banner runs across the
 * top and everything shifts down by its height (`--shell-top`). Hosts the ⌘K
 * command palette.
 */
export function AppShell({ children }: Readonly<{ children: React.ReactNode }>) {
  useConsoleTheme()
  const pathname = usePathname()
  const reduceMotion = useReducedMotion()
  const { isViewingAs } = useBranchScope()
  usePaletteShortcut()
  const [collapsed, toggleCollapsed] = useSidebarCollapsed()
  const [drawerOpen, setDrawerOpen] = React.useState(false)
  const layout = collapsed ? LAYOUT.rail : LAYOUT.expanded

  // Close the drawer when the route changes.
  const [drawerPath, setDrawerPath] = React.useState(pathname)
  if (drawerPath !== pathname) {
    setDrawerPath(pathname)
    setDrawerOpen(false)
  }

  return (
    <div
      className={cn(CONSOLE_THEME_CLASS, "relative min-h-screen bg-background")}
      style={{ "--shell-top": isViewingAs ? VIEW_AS_BAR_HEIGHT : "0px" } as React.CSSProperties}
    >
      <AnimatePresence>{isViewingAs && <ViewAsBar />}</AnimatePresence>

      <aside
        className={cn(
          "fixed top-[calc(var(--shell-top)+0.75rem)] bottom-3 left-3 z-30 hidden transition-[width,top] duration-300 ease-out motion-reduce:transition-none lg:block",
          layout.sidebar
        )}
      >
        <ConsoleSidebar collapsed={collapsed} onToggleCollapsed={toggleCollapsed} />
      </aside>

      <AnimatePresence>
        {drawerOpen && <MobileDrawer reduceMotion={reduceMotion} onClose={() => setDrawerOpen(false)} />}
      </AnimatePresence>

      <div
        className={cn(
          "relative min-w-0 overflow-x-clip pt-(--shell-top) transition-[padding] duration-300 ease-out motion-reduce:transition-none",
          layout.content
        )}
      >
        <ConsoleTopbar drawerOpen={drawerOpen} onOpenDrawer={() => setDrawerOpen(true)} />

        <main className="mx-auto w-full max-w-7xl px-4 pt-2 pb-10 sm:px-6 lg:px-8">
          {/* Gentle per-route crossfade; pages layer their own content
              stagger on top (see PageStagger). */}
          <motion.div
            key={pathname}
            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            {children}
          </motion.div>
        </main>
      </div>

      <CommandPalette />
    </div>
  )
}

/** The sidebar as a floating panel over a faint scrim, on small screens. */
function MobileDrawer({ reduceMotion, onClose }: Readonly<{ reduceMotion: boolean | null; onClose: () => void }>) {
  const hidden = reduceMotion ? { opacity: 0 } : { x: "-110%" }
  const shown = reduceMotion ? { opacity: 1 } : { x: 0 }

  return (
    <div className="fixed inset-0 z-40 lg:hidden">
      <motion.button
        type="button"
        aria-label="Close menu"
        tabIndex={-1}
        className="absolute inset-0 bg-overlay/20 backdrop-blur-[2px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.aside
        role="dialog"
        aria-modal="true"
        aria-label="Console navigation"
        className="absolute top-3 bottom-3 left-3 w-72 max-w-[calc(100vw-1.5rem)] rounded-xl shadow-overlay"
        initial={hidden}
        animate={shown}
        exit={hidden}
        transition={{ type: "spring", stiffness: 380, damping: 38 }}
      >
        <ConsoleSidebar inDrawer onNavigate={onClose} />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className={cn(ROUND_BUTTON, "absolute top-4 right-4 size-9 shadow-none")}
        >
          <XIcon aria-hidden />
        </button>
      </motion.aside>
    </div>
  )
}
