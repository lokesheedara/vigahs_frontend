"use client"

import * as React from "react"
import { Popover } from "@base-ui/react/popover"
import { CheckIcon, ChevronsUpDownIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { POPUP_SURFACE } from "@/components/ui/popup-surface"
import { CommandList } from "@/components/command/command-list"
import { useViewAsBranch } from "@/components/branches/use-view-as-branch"
import { useBranchScope } from "@/src/hooks/use-branch-scope"
import { useBranch, useBranches } from "@/src/hooks/use-branches"
import { useEmployees } from "@/src/hooks/use-employees"
import { usePettyCashBalance } from "@/src/hooks/use-petty-cash"
import { BranchMark, type BranchMarkTone } from "./branch-mark"
import { COMPANY_OPTION_ID, buildBranchSwitcherGroups, type BranchOption } from "./branch-switcher-items"
import { RailTooltip } from "./rail-tooltip"

const COMPANY_TITLE = "All branches"
/** Soft grey tile holding the current scope, near the top of the sidebar. */
const SWITCHER_TILE = "rounded-lg bg-overlay/[0.035] px-2 py-2"

interface BranchSwitcherProps {
  rail: boolean
}

interface Identity {
  title: string
  subtitle: string
  tone: BranchMarkTone
}

/** What the switcher shows for the current scope. */
function useScopeIdentity(): Identity {
  const { isRoot, isViewingAs, branchId } = useBranchScope()
  const name = useBranch(branchId).data?.name
  if (isRoot && !isViewingAs) return { title: COMPANY_TITLE, subtitle: "Company view", tone: "company" }
  return {
    title: name ?? "Loading branch…",
    subtitle: isViewingAs ? "Viewing as branch" : "Your branch",
    tone: isViewingAs ? "viewing" : "branch",
  }
}

/**
 * Workspace-style switcher at the top of the sidebar. A root admin opens a
 * searchable list to view the console as any branch or the whole company; a
 * branch admin just sees their branch.
 */
export function BranchSwitcher({ rail }: BranchSwitcherProps) {
  const { isRoot } = useBranchScope()
  const identity = useScopeIdentity()
  const [open, setOpen] = React.useState(false)

  const face = <SwitcherFace identity={identity} rail={rail} interactive={isRoot} />

  if (!isRoot) {
    return (
      <RailTooltip enabled={rail} content={identity.title}>
        <div className={cn("flex items-center", rail ? "justify-center" : SWITCHER_TILE)}>{face}</div>
      </RailTooltip>
    )
  }

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <RailTooltip enabled={rail && !open} content={`${identity.title} · switch branch`}>
        <Popover.Trigger
          aria-label={`Switch branch. Current: ${identity.title}`}
          className={cn(
            "group flex w-full items-center outline-none transition-colors hover:bg-overlay/[0.06] focus-visible:ring-4 focus-visible:ring-ring/25 data-popup-open:bg-overlay/[0.06] motion-reduce:transition-none",
            rail ? "mx-auto size-11 justify-center rounded-full" : SWITCHER_TILE
          )}
        >
          {face}
        </Popover.Trigger>
      </RailTooltip>
      <Popover.Portal>
        <Popover.Positioner side={rail ? "right" : "bottom"} align="start" sideOffset={8} className="z-50 outline-none">
          <Popover.Popup
            className={cn(POPUP_SURFACE, "flex max-h-[min(28rem,70dvh)] w-[max(var(--anchor-width),18rem)] flex-col overflow-hidden rounded-xl")}
          >
            <Popover.Title className="sr-only">Switch branch</Popover.Title>
            <BranchSwitcherMenu onDone={() => setOpen(false)} />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}

function SwitcherFace({ identity, rail, interactive }: { identity: Identity; rail: boolean; interactive: boolean }) {
  return (
    <>
      <BranchMark name={identity.title} tone={identity.tone} />
      {!rail && (
        <>
          <span className="ml-2.5 min-w-0 flex-1 text-left leading-tight">
            <span className="block truncate text-sm font-medium text-foreground">{identity.title}</span>
            <span className={cn("block truncate text-xs", identity.tone === "viewing" ? "text-sea" : "text-muted-foreground")}>
              {identity.subtitle}
            </span>
          </span>
          {interactive && (
            <ChevronsUpDownIcon className="ml-2 size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" aria-hidden />
          )}
        </>
      )}
    </>
  )
}

/**
 * The open switcher's list. Mounted only while open, so the stats behind each
 * branch's hint (staff, float) are fetched on demand and then cached.
 */
function BranchSwitcherMenu({ onDone }: { onDone: () => void }) {
  const { branchId, isViewingAs } = useBranchScope()
  const { enter, exit } = useViewAsBranch()
  const branches = useBranches()
  const employees = useEmployees()
  const balances = usePettyCashBalance()

  const groups = React.useMemo(
    () =>
      buildBranchSwitcherGroups({
        branches: branches.data ?? [],
        employees: employees.data,
        balances: balances.data,
      }),
    [branches.data, employees.data, balances.data]
  )
  const currentId = isViewingAs && branchId ? branchId : COMPANY_OPTION_ID

  const handleSelect = (option: BranchOption) => {
    onDone()
    if (option.id === currentId) return
    if (option.branch) enter(option.branch, "stay")
    else exit()
  }

  return (
    <CommandList
      groups={groups}
      onSelect={handleSelect}
      label="Find a branch"
      placeholder="Find a branch…"
      emptyLabel={branches.isLoading ? "Loading branches…" : "No branch matches"}
      initialActiveId={currentId}
      renderMeta={(option) =>
        option.id === currentId ? <CheckIcon className="size-4 shrink-0 text-sea" aria-label="Current" /> : null
      }
      className="min-h-0 flex-1"
    />
  )
}
