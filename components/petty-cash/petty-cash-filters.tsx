"use client"

import { X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, type SelectOption } from "@/components/ui/select"
import { SegmentedControl } from "@/components/ui/segmented-control"
import { InlineField } from "@/components/module-kit/inline-field"
import type { Branch } from "@/src/types/domain"
import type { PettyCashEntryType } from "@/src/types/petty-cash"

/** Sentinel option values representing "no filter". */
const ALL_MOVEMENTS = "ALL"
const ALL_BRANCHES = "__all_branches__"

type MovementSegment = PettyCashEntryType | typeof ALL_MOVEMENTS

const MOVEMENT_OPTIONS = [
  { value: ALL_MOVEMENTS, label: "All" },
  { value: "CREDIT", label: "Cash in" },
  { value: "DEBIT", label: "Cash out" },
] as const


export interface PettyCashFiltersValue {
  entryType: PettyCashEntryType | undefined
  /** Free text; matched exactly by the server. */
  category: string
  dateFrom: string
  dateTo: string
  branchId: string | undefined
}

export const emptyPettyCashFilters: PettyCashFiltersValue = {
  entryType: undefined,
  category: "",
  dateFrom: "",
  dateTo: "",
  branchId: undefined,
}

interface FilterProps {
  value: PettyCashFiltersValue
  onChange: (value: PettyCashFiltersValue) => void
}

/** All / Cash in / Cash out — the ledger's direction segments. */
export function MovementFilter({ value, onChange }: FilterProps) {
  return (
    <SegmentedControl<MovementSegment>
      aria-label="Filter by movement type"
      options={MOVEMENT_OPTIONS}
      value={value.entryType ?? ALL_MOVEMENTS}
      onValueChange={(next) =>
        onChange({ ...value, entryType: next === ALL_MOVEMENTS ? undefined : next })
      }
    />
  )
}

interface PettyCashFiltersProps extends FilterProps {
  /** Only ROOT_ADMIN sees the branch dropdown — an ADMIN is always scoped. */
  showBranchFilter: boolean
  branches?: Branch[]
  branchesLoading?: boolean
}

function isFiltered(value: PettyCashFiltersValue): boolean {
  return (
    Boolean(value.entryType) ||
    value.category.trim() !== "" ||
    Boolean(value.dateFrom) ||
    Boolean(value.dateTo) ||
    Boolean(value.branchId)
  )
}

/**
 * Category, date-range (and, for root, branch) filters for the petty cash
 * ledger. The same window also drives the balance totals, so a filtered view
 * shows the net movement for exactly the rows listed.
 */
export function PettyCashFilters({
  value,
  onChange,
  showBranchFilter,
  branches,
  branchesLoading,
}: PettyCashFiltersProps) {
  const branchOptions: SelectOption[] = [
    { value: ALL_BRANCHES, label: "All branches" },
    ...(branches ?? []).map((branch) => ({ value: branch.id, label: branch.name })),
  ]

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <InlineField id="petty-cash-category-filter" label="Category">
        <Input
          id="petty-cash-category-filter"
          className="w-36"
          placeholder="e.g. fuel"
          value={value.category}
          onChange={(event) => onChange({ ...value, category: event.target.value })}
        />
      </InlineField>

      <InlineField id="petty-cash-date-from" label="From date">
        <Input
          id="petty-cash-date-from"
          type="date"
          className="w-[10.5rem]"
          value={value.dateFrom}
          max={value.dateTo || undefined}
          onChange={(event) => onChange({ ...value, dateFrom: event.target.value })}
        />
      </InlineField>

      <InlineField id="petty-cash-date-to" label="To date">
        <Input
          id="petty-cash-date-to"
          type="date"
          className="w-[10.5rem]"
          value={value.dateTo}
          min={value.dateFrom || undefined}
          onChange={(event) => onChange({ ...value, dateTo: event.target.value })}
        />
      </InlineField>

      {showBranchFilter && (
        <Select
          aria-label="Filter by branch"
          className="w-48"
          placeholder={branchesLoading ? "Loading branches…" : "All branches"}
          disabled={branchesLoading}
          items={branchOptions}
          value={value.branchId ?? ALL_BRANCHES}
          onValueChange={(next) =>
            onChange({ ...value, branchId: next === ALL_BRANCHES ? undefined : next })
          }
        />
      )}

      {isFiltered(value) && (
        <Button variant="ghost" size="sm" onClick={() => onChange(emptyPettyCashFilters)}>
          <X />
          Clear filters
        </Button>
      )}
    </div>
  )
}
