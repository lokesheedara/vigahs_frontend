"use client"

import { motion, useReducedMotion } from "framer-motion"
import { ArrowLeftRightIcon, EyeIcon, LogOutIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useViewAsBranch } from "@/components/branches/use-view-as-branch"
import { useBranchScope } from "@/src/hooks/use-branch-scope"
import { useBranch } from "@/src/hooks/use-branches"
import { useCommandPaletteStore } from "./command-palette/palette-store"

/** Height of the bar; the shell offsets the sidebar and content by it. */
export const VIEW_AS_BAR_HEIGHT = "2.75rem"

/**
 * Slim, light banner while a root admin views the console as one branch, so
 * it's never mistaken for the company view. Offers a quick switch and the
 * way back to the company view.
 */
export function ViewAsBar() {
  const reduceMotion = useReducedMotion()
  const { branchId } = useBranchScope()
  const { exit } = useViewAsBranch()
  const openPalette = useCommandPaletteStore((s) => s.setOpen)
  const name = useBranch(branchId).data?.name ?? "branch"

  return (
    <motion.div
      role="region"
      aria-label="Viewing as branch"
      initial={reduceMotion ? { opacity: 0 } : { y: "-100%" }}
      animate={reduceMotion ? { opacity: 1 } : { y: 0 }}
      exit={reduceMotion ? { opacity: 0 } : { y: "-100%" }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      style={{ height: VIEW_AS_BAR_HEIGHT }}
      className="fixed inset-x-0 top-0 z-[35] border-b border-sea/15 bg-[color-mix(in_oklab,var(--p-sea)_9%,var(--card))] text-sm"
    >
      <div className="mx-auto flex h-full max-w-[100rem] items-center gap-2.5 px-4 sm:px-6">
        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-sea/15 text-sea">
          <EyeIcon className="size-3.5" aria-hidden />
        </span>
        <p className="min-w-0 truncate text-foreground/90">
          Viewing as <strong className="font-medium text-foreground">{name}</strong>
          <span className="hidden text-muted-foreground md:inline"> · lists, figures and new records are scoped to this branch</span>
        </p>

        <div className="ml-auto flex shrink-0 items-center gap-1.5">
          <Button variant="ghost" size="xs" onClick={() => openPalette(true)} className="hidden sm:inline-flex">
            <ArrowLeftRightIcon aria-hidden />
            Switch
          </Button>
          <Button size="xs" onClick={() => exit()}>
            <LogOutIcon aria-hidden />
            <span className="sm:hidden">Exit</span>
            <span className="hidden sm:inline">Exit to company view</span>
          </Button>
        </div>
      </div>
    </motion.div>
  )
}
