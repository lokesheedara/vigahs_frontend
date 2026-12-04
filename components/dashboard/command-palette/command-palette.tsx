"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { CornerDownLeftIcon } from "lucide-react"

import { CommandList } from "@/components/command/command-list"
import { Kbd } from "@/components/command/kbd"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { useViewAsBranch } from "@/components/branches/use-view-as-branch"
import { useAuth } from "@/src/hooks/use-auth"
import { useBranchScope } from "@/src/hooks/use-branch-scope"
import { useBranches } from "@/src/hooks/use-branches"
import { useCreateIntentStore } from "@/src/stores/create-intent-store"
import { buildPaletteGroups, type PaletteCommand } from "./palette-commands"
import { useCommandPaletteStore } from "./palette-store"

/** Keyboard legend under the results. */
function PaletteFooter() {
  return (
    <div className="flex items-center gap-4 border-t border-overlay/[0.06] bg-overlay/[0.02] px-5 py-3 text-[11px] text-muted-foreground">
      <span className="inline-flex items-center gap-1.5">
        <Kbd>↑</Kbd>
        <Kbd>↓</Kbd> to move
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Kbd>
          <CornerDownLeftIcon className="size-3" aria-hidden />
        </Kbd>
        to open
      </span>
      <span className="ml-auto inline-flex items-center gap-1.5">
        <Kbd>Esc</Kbd> to close
      </span>
    </div>
  )
}

/** Runs a palette command: navigate (optionally opening a create dialog) or switch scope. */
function usePaletteRunner() {
  const router = useRouter()
  const requestCreate = useCreateIntentStore((s) => s.request)
  const { enter, exit } = useViewAsBranch()
  const { isRoot } = useBranchScope()
  const { data: branches } = useBranches(isRoot)

  return React.useCallback(
    (command: PaletteCommand) => {
      const { run } = command
      if (run.type === "navigate") {
        if (run.create) requestCreate(run.create)
        router.push(run.href)
      } else if (run.type === "exit-view-as") {
        exit()
      } else {
        const branch = branches?.find((b) => b.id === run.branchId)
        if (branch) enter(branch, "stay")
      }
    },
    [router, requestCreate, enter, exit, branches]
  )
}

/**
 * ⌘K command palette: jump to any module, start a common record, or (root)
 * switch which branch the console is viewing.
 */
export function CommandPalette() {
  const open = useCommandPaletteStore((s) => s.open)
  const setOpen = useCommandPaletteStore((s) => s.setOpen)
  const { user } = useAuth()
  const scope = useBranchScope()
  const { data: branches } = useBranches(scope.isRoot)
  const runCommand = usePaletteRunner()

  const groups = React.useMemo(
    () =>
      buildPaletteGroups({
        role: user?.role,
        isViewingAs: scope.isViewingAs,
        viewingBranchId: scope.isViewingAs ? scope.branchId : undefined,
        branches,
      }),
    [user?.role, scope.isViewingAs, scope.branchId, branches]
  )

  const handleSelect = (command: PaletteCommand) => {
    setOpen(false)
    runCommand(command)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        showClose={false}
        className="top-[12vh] flex max-h-[min(34rem,76dvh)] max-w-xl translate-y-0 flex-col gap-0 overflow-hidden p-0"
      >
        <DialogTitle className="sr-only">Command palette</DialogTitle>
        <CommandList
          groups={groups}
          onSelect={handleSelect}
          label="Search modules and actions"
          placeholder="Search modules, actions, branches…"
          emptyLabel="Nothing matches that. Try a module name, like “vehicles”."
          isAccent={(command) => command.run.type === "exit-view-as"}
          className="min-h-0 flex-1"
        />
        <PaletteFooter />
      </DialogContent>
    </Dialog>
  )
}
