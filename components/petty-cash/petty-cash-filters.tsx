"use client"

import { X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, type SelectOption } from "@/components/ui/select"
import type { Branch } from "@/src/types/domain"
import {
  PETTY_CASH_ENTRY_TYPE_LABELS,
  type PettyCashEntryType,
} from "@/src/types/petty-cash"

/** Sentinel option values representing "no filter". */
const ALL_TYPES = "__all_types__"
const ALL_BRANCHES = "__all_branches__"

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

interface PettyCashFiltersProps {
  value: PettyCashFiltersValue
  onChange: (value: PettyCashFiltersValue) => void
  /** Only ROOT_ADMIN sees the branch dropdown — an ADMIN is always scoped. */
  showBranchFilter: boolean
  branches?: Branch[]
  branchesLoading?: boolean
}

const TYPE_OPTIONS: SelectOption[] = [
  { value: ALL_TYPES, label: "All movements" },
  { value: "CREDIT", label: PETTY_CASH_ENTRY_TYPE_LABELS.CREDIT },
  { value: "DEBIT", label: PETTY_CASH_ENTRY_TYPE_LABELS.DEBIT },
]

/**
 * Direction, category, date-range (and, for root, branch) filters for the petty
 * cash ledger. The same values also drive the balance totals, so a filtered view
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

  const hasActiveFilters =
    Boolean(value.entryType) ||
    value.category.trim() !== "" ||
    Boolean(value.dateFrom) ||
    Boolean(value.dateTo) ||
    Boolean(value.branchId)

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="grid gap-1.5">
        <Label htmlFor="petty-cash-type-filter">Movement</Label>
        <Select
          id="petty-cash-type-filter"
          aria-label="Filter by movement type"
          className="w-40"
          placeholder="All movements"
          items={TYPE_OPTIONS}
          value={value.entryType ?? ALL_TYPES}
          onValueChange={(next) =>
            onChange({
              ...value,
              entryType: next === ALL_TYPES ? undefined : (next as PettyCashEntryType),
            })
          }
        />
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="petty-cash-category-filter">Category</Label>
        <Input
          id="petty-cash-category-filter"
          className="w-44"
          placeholder="e.g. fuel"
          value={value.category}
          onChange={(event) => onChange({ ...value, category: event.target.value })}
        />
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="petty-cash-date-from">From date</Label>
        <Input
          id="petty-cash-date-from"
          type="date"
          className="w-[10.5rem]"
          value={value.dateFrom}
          max={value.dateTo || undefined}
          onChange={(event) => onChange({ ...value, dateFrom: event.target.value })}
        />
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="petty-cash-date-to">To date</Label>
        <Input
          id="petty-cash-date-to"
          type="date"
          className="w-[10.5rem]"
          value={value.dateTo}
          min={value.dateFrom || undefined}
          onChange={(event) => onChange({ ...value, dateTo: event.target.value })}
        />
      </div>

      {showBranchFilter && (
        <div className="grid gap-1.5">
          <Label htmlFor="petty-cash-branch-filter">Branch</Label>
          <Select
            id="petty-cash-branch-filter"
            aria-label="Filter by branch"
            className="w-56"
            placeholder={branchesLoading ? "Loading branches…" : "All branches"}
            disabled={branchesLoading}
            items={branchOptions}
            value={value.branchId ?? ALL_BRANCHES}
            onValueChange={(next) =>
              onChange({
                ...value,
                branchId: next === ALL_BRANCHES ? undefined : next,
              })
            }
          />
        </div>
      )}

      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={() => onChange(emptyPettyCashFilters)}>
          <X />
          Clear filters
        </Button>
      )}
    </div>
  )
}
