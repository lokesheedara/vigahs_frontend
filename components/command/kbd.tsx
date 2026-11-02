import * as React from "react"

import { cn } from "@/lib/utils"

/** A keyboard key cap, for shortcut hints. */
export function Kbd({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-md border border-overlay/[0.08] bg-card px-1 font-sans text-[10px] font-medium text-muted-foreground shadow-raised",
        className
      )}
    >
      {children}
    </kbd>
  )
}
