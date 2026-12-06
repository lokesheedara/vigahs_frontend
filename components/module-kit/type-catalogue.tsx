"use client"

import * as React from "react"
import { PlusIcon, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { EmptyState, ErrorState } from "@/components/shared/data-states"
import { PageHeader } from "@/components/shared/page-header"
import { TILE_GRID, TileGridSkeleton, TileIcon } from "@/components/module-kit/item-tile"
import { ListPanel, ListToolbar } from "@/components/module-kit/list-panel"
import { SegmentedControl } from "@/components/ui/segmented-control"
import { ActiveBadge } from "@/components/shared/status-badge"
import { TILE_CLASS } from "@/components/shared/tile"
import { formatDate } from "@/src/lib/format"

export interface CatalogueType {
  id: string
  name: string
  description: string | null
  is_active: boolean
  created_at: string
}

type StatusSegment = "all" | "active" | "inactive"

const MATCHES: Record<StatusSegment, (type: CatalogueType) => boolean> = {
  all: () => true,
  active: (type) => type.is_active,
  inactive: (type) => !type.is_active,
}

interface TypeCatalogueProps {
  /** Page title, e.g. "Vehicle types". */
  title: string
  /** Icon on each type card. */
  icon: LucideIcon
  /** Empty-state title, e.g. "No vehicle types yet". */
  emptyTitle: string
  /** Empty-state hint for an admin who can create the first type. */
  emptyHintCreate: string
  /** Empty-state hint for everyone else. */
  emptyHint: string
  types: readonly CatalogueType[] | undefined
  isLoading: boolean
  error: unknown
  onRetry: () => void
  /** Root and branch admins may add types; anyone else gets no create action. */
  canCreate: boolean
  onCreate: () => void
}

function TypeCard({ type, icon }: Readonly<{ type: CatalogueType; icon: LucideIcon }>) {
  return (
    <li className={cn(TILE_CLASS, "flex flex-col gap-4")}>
      <div className="flex items-start gap-3">
        <TileIcon icon={icon} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[0.9375rem] font-medium capitalize">{type.name}</h3>
          <p className="truncate text-xs text-muted-foreground">{type.description || "—"}</p>
        </div>
        <ActiveBadge active={type.is_active} />
      </div>
      <p className="text-xs text-muted-foreground">Created {formatDate(type.created_at)}</p>
    </li>
  )
}

/**
 * An org-wide type catalogue (vehicle or inventory types): every user can see
 * it, and any admin (root or branch) can add to it. The API has no update or delete endpoint
 * for types, so the cards carry no actions by design.
 */
export function TypeCatalogue({
  title,
  icon,
  emptyTitle,
  emptyHintCreate,
  emptyHint,
  types = [],
  isLoading,
  error,
  onRetry,
  canCreate,
  onCreate,
}: TypeCatalogueProps) {
  const [segment, setSegment] = React.useState<StatusSegment>("all")
  const shown = types.filter(MATCHES[segment])
  const active = types.filter(MATCHES.active).length
  const createButton = canCreate && (
    <Button onClick={onCreate}>
      <PlusIcon />
      New type
    </Button>
  )

  const options = [
    { value: "all", label: "All", count: types.length },
    { value: "active", label: "Active", count: active },
    { value: "inactive", label: "Inactive", count: types.length - active },
  ] as const

  let content: React.ReactNode
  if (isLoading) content = <TileGridSkeleton count={3} />
  else if (error) content = <ErrorState error={error} onRetry={onRetry} />
  else if (types.length === 0) {
    content = (
      <EmptyState
        icon={icon}
        title={emptyTitle}
        description={canCreate ? emptyHintCreate : emptyHint}
      />
    )
  } else {
    content = (
      <ul className={TILE_GRID} aria-label={title}>
        {shown.map((type) => (
          <TypeCard key={type.id} type={type} icon={icon} />
        ))}
      </ul>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={title}
        description={
          canCreate
            ? "Shared across every branch. Types can be created but not edited or deleted."
            : "Shared across every branch. Only an administrator can add new types."
        }
      />
      <ListPanel
        label={`${title} catalogue`}
        toolbar={
          <ListToolbar actions={createButton}>
            <SegmentedControl aria-label="Status" options={options} value={segment} onValueChange={setSegment} />
          </ListToolbar>
        }
      >
        {content}
      </ListPanel>
    </div>
  )
}
