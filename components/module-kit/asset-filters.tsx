"use client"

import { X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Select, type SelectOption } from "@/components/ui/select"
import { SegmentedControl } from "@/components/ui/segmented-control"

/** Sentinel option values representing "no filter". */
const ALL_TYPES = "__all_types__"
const ALL_BRANCHES = "__all_branches__"

const STATUS_OPTIONS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
] as const

export interface AssetFiltersValue {
  typeId: string | undefined
  branchId: string | undefined
  activeOnly: boolean
}

export const NO_ASSET_FILTERS: AssetFiltersValue = {
  typeId: undefined,
  branchId: undefined,
  activeOnly: false,
}

interface Named {
  id: string
  name: string
}

interface AssetFiltersProps {
  value: AssetFiltersValue
  onChange: (value: AssetFiltersValue) => void
  /** e.g. "vehicle type": names the type filter ("Filter by vehicle type"). */
  typeNoun: string
  types: readonly Named[]
  typesLoading?: boolean
  /** Only ROOT_ADMIN sees the branch dropdown — an ADMIN is always scoped. */
  showBranchFilter: boolean
  branches?: readonly Named[]
  branchesLoading?: boolean
}

function withAll(label: string, value: string, rows: readonly Named[]): SelectOption[] {
  return [{ value, label }, ...rows.map((row) => ({ value: row.id, label: row.name }))]
}

/**
 * Toolbar filters for a typed asset list (vehicles, inventory): All / Active
 * segments, the type and, for root, the branch.
 */
export function AssetFilters({
  value,
  onChange,
  typeNoun,
  types,
  typesLoading,
  showBranchFilter,
  branches = [],
  branchesLoading,
}: AssetFiltersProps) {
  const hasActiveFilters = Boolean(value.typeId) || Boolean(value.branchId) || value.activeOnly

  return (
    <>
      <SegmentedControl
        aria-label="Status"
        options={STATUS_OPTIONS}
        value={value.activeOnly ? "active" : "all"}
        onValueChange={(next) => onChange({ ...value, activeOnly: next === "active" })}
      />
      <Select
        aria-label={`Filter by ${typeNoun}`}
        className="w-40"
        placeholder={typesLoading ? "Loading types…" : "All types"}
        disabled={typesLoading}
        items={withAll("All types", ALL_TYPES, types)}
        value={value.typeId ?? ALL_TYPES}
        onValueChange={(next) => onChange({ ...value, typeId: next === ALL_TYPES ? undefined : next })}
      />
      {showBranchFilter && (
        <Select
          aria-label="Filter by branch"
          className="w-48"
          placeholder={branchesLoading ? "Loading branches…" : "All branches"}
          disabled={branchesLoading}
          items={withAll("All branches", ALL_BRANCHES, branches)}
          value={value.branchId ?? ALL_BRANCHES}
          onValueChange={(next) =>
            onChange({ ...value, branchId: next === ALL_BRANCHES ? undefined : next })
          }
        />
      )}
      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={() => onChange(NO_ASSET_FILTERS)}>
          <X />
          Clear
        </Button>
      )}
    </>
  )
}

/** Placeholder for a form's type select: loading, pick one, or none to pick. */
export function typeSelectPlaceholder(loading: boolean | undefined, count: number, noun: string): string {
  if (loading) return "Loading types…"
  return count > 0 ? "Select a type" : `No active ${noun} types`
}
