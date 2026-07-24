"use client"

import { X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, type SelectOption } from "@/components/ui/select"
import type { Branch } from "@/src/types/branch"

/** Sentinel option value representing "no branch filter". */
const ALL_BRANCHES = "__all__"

export interface InvoiceFiltersValue {
  dateFrom: string
  dateTo: string
  branchId: string | undefined
}

interface InvoiceFiltersProps {
  value: InvoiceFiltersValue
  onChange: (value: InvoiceFiltersValue) => void
  /** Only ROOT_ADMIN sees the branch dropdown. */
  showBranchFilter: boolean
  branches: Branch[]
  branchesLoading?: boolean
}

/**
 * Date-range (and, for root, branch) filters for the invoice list.
 */
export function InvoiceFilters({
  value,
  onChange,
  showBranchFilter,
  branches,
  branchesLoading,
}: InvoiceFiltersProps) {
  const branchOptions: SelectOption[] = [
    { value: ALL_BRANCHES, label: "All branches" },
    ...branches.map((branch) => ({ value: branch.id, label: branch.name })),
  ]

  const hasActiveFilters =
    Boolean(value.dateFrom) || Boolean(value.dateTo) || Boolean(value.branchId)

  const handleClear = () => {
    onChange({ dateFrom: "", dateTo: "", branchId: undefined })
  }

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="grid gap-1.5">
        <Label htmlFor="invoice-date-from">From date</Label>
        <Input
          id="invoice-date-from"
          type="date"
          className="w-[10.5rem]"
          value={value.dateFrom}
          max={value.dateTo || undefined}
          onChange={(event) =>
            onChange({ ...value, dateFrom: event.target.value })
          }
        />
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="invoice-date-to">To date</Label>
        <Input
          id="invoice-date-to"
          type="date"
          className="w-[10.5rem]"
          value={value.dateTo}
          min={value.dateFrom || undefined}
          onChange={(event) =>
            onChange({ ...value, dateTo: event.target.value })
          }
        />
      </div>

      {showBranchFilter && (
        <div className="grid gap-1.5">
          <Label htmlFor="invoice-branch-filter">Branch</Label>
          <Select
            id="invoice-branch-filter"
            aria-label="Filter by branch"
            className="w-56"
            placeholder={branchesLoading ? "Loading branches…" : "All branches"}
            disabled={branchesLoading}
            options={branchOptions}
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
        <Button variant="ghost" size="sm" onClick={handleClear}>
          <X />
          Clear filters
        </Button>
      )}
    </div>
  )
}
