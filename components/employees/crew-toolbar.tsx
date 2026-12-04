"use client"

import * as React from "react"
import { DownloadIcon, SearchIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SegmentedControl } from "@/components/ui/segmented-control"
import { Select, type SelectOption } from "@/components/ui/select"
import { COLUMN_GROUPS, type ColumnGroupId } from "@/components/employees/crew-columns"
import { NO_CREW_FILTERS, type CrewFilters } from "@/components/employees/crew-register"
import { cn } from "@/lib/utils"

const ALL_NATIONALITIES = "__all_nationalities__"

/** "Expiring soon" covers expired documents and those inside the warning window. */
const ATTENTION_OPTIONS = [
  { value: "all", label: "All crew" },
  { value: "attention", label: "Expiring soon" },
] as const

interface CrewToolbarProps {
  filters: CrewFilters
  onFiltersChange: (filters: CrewFilters) => void
  nationalities: readonly string[]
  visibleGroups: ReadonlySet<ColumnGroupId>
  onToggleGroup: (group: ColumnGroupId) => void
  onExport: () => void
  exportDisabled: boolean
  /** Extra controls such as the root-admin branch filter. */
  children?: React.ReactNode
}

function isFiltered(filters: CrewFilters): boolean {
  return (
    filters.search.trim() !== "" || filters.nationality !== null || filters.expiringOnly
  )
}

function ColumnGroupToggles({
  visibleGroups,
  onToggleGroup,
}: Pick<CrewToolbarProps, "visibleGroups" | "onToggleGroup">) {
  return (
    <div role="group" aria-label="Column groups" className="flex items-center gap-1">
      <span className="mr-1 text-xs text-muted-foreground">Columns</span>
      {COLUMN_GROUPS.map((group) => {
        const pressed = visibleGroups.has(group.id)
        return (
          <button
            key={group.id}
            type="button"
            aria-pressed={pressed}
            onClick={() => onToggleGroup(group.id)}
            className={cn(
              "h-7 rounded-full border px-3 text-xs font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
              pressed
                ? "border-transparent bg-sea/10 text-sea"
                : "border-overlay/10 text-muted-foreground hover:bg-overlay/[0.04] hover:text-foreground",
            )}
          >
            {group.label}
          </button>
        )
      })}
    </div>
  )
}

/**
 * All crew / Expiring soon segments (expired, or expiring within
 * the warning window), search, nationality, column-group toggles and export.
 */
export function CrewToolbar({
  filters,
  onFiltersChange,
  nationalities,
  visibleGroups,
  onToggleGroup,
  onExport,
  exportDisabled,
  children,
}: CrewToolbarProps) {
  const nationalityItems: SelectOption[] = [
    { value: ALL_NATIONALITIES, label: "All nationalities" },
    ...nationalities.map((nationality) => ({ value: nationality, label: nationality })),
  ]

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-72">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search crew"
            placeholder="Search name, FIN, WP or passport"
            className="pl-9"
            value={filters.search}
            onChange={(event) => onFiltersChange({ ...filters, search: event.target.value })}
          />
        </div>
        <Select
          aria-label="Filter by nationality"
          className="w-48"
          items={nationalityItems}
          value={filters.nationality ?? ALL_NATIONALITIES}
          onValueChange={(next) =>
            onFiltersChange({ ...filters, nationality: next === ALL_NATIONALITIES ? null : next })
          }
        />
        <SegmentedControl
          aria-label="Document status"
          options={ATTENTION_OPTIONS}
          value={filters.expiringOnly ? "attention" : "all"}
          onValueChange={(next) => onFiltersChange({ ...filters, expiringOnly: next === "attention" })}
        />
        {children}
        {isFiltered(filters) && (
          <Button variant="ghost" size="sm" onClick={() => onFiltersChange(NO_CREW_FILTERS)}>
            <XIcon />
            Clear filters
          </Button>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ColumnGroupToggles visibleGroups={visibleGroups} onToggleGroup={onToggleGroup} />
        <Button variant="outline" size="sm" onClick={onExport} disabled={exportDisabled}>
          <DownloadIcon />
          Export CSV
        </Button>
      </div>
    </div>
  )
}
