"use client"

import * as React from "react"
import { Building2, CircleCheckIcon, CirclePauseIcon, PlusIcon, SparklesIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { SegmentedControl } from "@/components/ui/segmented-control"
import { EmptyState, ErrorState } from "@/components/shared/data-states"
import { KpiRow, type Kpi } from "@/components/module-kit/kpi-row"
import { TileGridSkeleton } from "@/components/module-kit/item-tile"
import { ListCount, ListPanel, ListToolbar } from "@/components/module-kit/list-panel"
import { BranchFormDialog } from "@/components/branches/branch-form-dialog"
import { BranchGrid } from "@/components/branches/branch-grid"
import { useBranches } from "@/src/hooks/use-branches"
import { useCreateIntent } from "@/src/hooks/use-create-intent"
import { formatDate } from "@/src/lib/format"
import type { Branch } from "@/src/types/domain"

type StatusSegment = "all" | "active" | "inactive"

const MATCHES: Record<StatusSegment, (branch: Branch) => boolean> = {
  all: () => true,
  active: (branch) => branch.is_active,
  inactive: (branch) => !branch.is_active,
}

function latest(branches: readonly Branch[]): Branch | undefined {
  return branches.reduce<Branch | undefined>(
    (newest, branch) => (!newest || branch.created_at > newest.created_at ? branch : newest),
    undefined,
  )
}

function branchKpis(branches: readonly Branch[] | undefined): Kpi[] {
  const count = (match: (branch: Branch) => boolean) => (branches ? branches.filter(match).length : null)
  const newest = branches && latest(branches)
  return [
    { label: "Branches", icon: Building2, value: count(MATCHES.all), caption: "Company locations" },
    { label: "Active", icon: CircleCheckIcon, value: count(MATCHES.active), tone: "ok", caption: "Open for work" },
    { label: "Inactive", icon: CirclePauseIcon, value: count(MATCHES.inactive), caption: "Closed or paused" },
    {
      label: "Newest",
      icon: SparklesIcon,
      value: branches ? (newest?.name ?? "—") : null,
      caption: newest && `Opened ${formatDate(newest.created_at)}`,
      size: "md",
    },
  ]
}

/**
 * The branches page body: KPI cards, then the branches as cards with an
 * All / Active / Inactive filter, plus the create and edit dialogs.
 */
export function BranchDirectory() {
  const branchesQuery = useBranches()
  const branches = branchesQuery.data
  const [segment, setSegment] = React.useState<StatusSegment>("all")
  const [createOpen, setCreateOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<Branch | null>(null)

  // "Add branch" from the command palette or the sidebar's quick create.
  useCreateIntent("branch", () => setCreateOpen(true))

  const all = branches ?? []
  const shown = all.filter(MATCHES[segment])
  const options = [
    { value: "all", label: "All", count: all.length },
    { value: "active", label: "Active", count: all.filter(MATCHES.active).length },
    { value: "inactive", label: "Inactive", count: all.filter(MATCHES.inactive).length },
  ] as const

  let content: React.ReactNode
  if (branchesQuery.isLoading) content = <TileGridSkeleton count={3} />
  else if (branchesQuery.isError) {
    content = <ErrorState error={branchesQuery.error} onRetry={() => branchesQuery.refetch()} />
  } else if (all.length === 0) {
    content = (
      <EmptyState
        icon={Building2}
        title="No branches yet"
        description="Create your first branch to begin onboarding admins and employees."
      />
    )
  } else {
    content = (
      <div className="flex flex-col gap-4">
        <ListCount value={shown.length} singular="branch" plural="branches" />
        <BranchGrid branches={shown} onEdit={setEditing} />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <KpiRow label="Branches at a glance" items={branchKpis(branches)} />
      <ListPanel
        label="Branches list"
        toolbar={
          <ListToolbar
            actions={
              <Button onClick={() => setCreateOpen(true)}>
                <PlusIcon />
                New branch
              </Button>
            }
          >
            <SegmentedControl aria-label="Status" options={options} value={segment} onValueChange={setSegment} />
          </ListToolbar>
        }
      >
        {content}
      </ListPanel>

      <BranchFormDialog open={createOpen} onOpenChange={setCreateOpen} />
      <BranchFormDialog
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
        branch={editing ?? undefined}
      />
    </div>
  )
}
