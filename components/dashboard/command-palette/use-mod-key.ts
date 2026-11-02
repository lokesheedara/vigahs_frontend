"use client"

import { useEffect, useSyncExternalStore } from "react"

import { useCommandPaletteStore } from "./palette-store"

const noopSubscribe = () => () => {}

function isApplePlatform(): boolean {
  return /mac|iphone|ipad/i.test(navigator.userAgent)
}

/** "⌘" on Apple devices, "Ctrl" elsewhere (and during server render). */
export function useModKeyLabel(): string {
  return useSyncExternalStore(
    noopSubscribe,
    () => (isApplePlatform() ? "⌘" : "Ctrl"),
    () => "Ctrl"
  )
}

/** ⌘K / Ctrl+K toggles the command palette anywhere in the console. */
export function usePaletteShortcut(): void {
  const toggle = useCommandPaletteStore((s) => s.toggle)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        toggle()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [toggle])
}
