"use client"

import { useLayoutEffect } from "react"

/** Class that switches the design tokens to the light console theme. */
export const CONSOLE_THEME_CLASS = "console"

/**
 * Put the light console theme on <html> while a console page is mounted, so
 * content rendered in portals (dialogs, menus, toasts) is themed as well.
 * The public site, which shares the document, gets its dark theme back on
 * the way out.
 */
export function useConsoleTheme(): void {
  useLayoutEffect(() => {
    const root = document.documentElement
    root.classList.add(CONSOLE_THEME_CLASS)
    return () => root.classList.remove(CONSOLE_THEME_CLASS)
  }, [])
}
