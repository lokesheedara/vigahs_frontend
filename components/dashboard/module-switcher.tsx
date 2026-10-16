"use client"

import * as React from "react"
import { LayoutGridIcon } from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { LauncherGrid } from "./launcher-grid"

/** Top-bar button that opens the module grid as a quick-switch dialog. */
export function ModuleSwitcher() {
  const [open, setOpen] = React.useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        aria-label="Switch module"
        className="flex size-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground shadow-raised transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <LayoutGridIcon className="size-5" />
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Switch module</DialogTitle>
          <DialogDescription>Jump to any section of the app.</DialogDescription>
        </DialogHeader>
        <LauncherGrid variant="switcher" onNavigate={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}
