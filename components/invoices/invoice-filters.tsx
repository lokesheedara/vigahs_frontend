"use client"

import { X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, type SelectOption } from "@/components/ui/select"
import { SegmentedControl } from "@/components/ui/segmented-control"
import { InlineField } from "@/components/module-kit/inline-field"
import type { Branch } from "@/src/types/domain"

/** Sentinel option value representing "all branches". */
const ALL_BRANCHES = "__all_branches__"

const LINK_OPTIONS = [
  { value: "all", label: "All files" },
  { value: "unlinked", label: "Not in register" },
] as const

export interface InvoiceFiltersValue {
  /** YYYY-MM-DD or empty. */
  dateFrom: string
  /** YYYY-MM-DD or empty. */
  dateTo: string
  branchId: string | undefined
  /** Only uploads that back no register line yet. */
  unlinkedOnly: boolean
}

export const NO_INVOICE_FILTERS: InvoiceFiltersValue = {
  dateFrom: "",
  dateTo: "",
  branchId: undefined,
  unlinkedOnly: false,
}

interface FilterProps {
  value: InvoiceFiltersValue
  onChange: (value: InvoiceFiltersValue) => void
}

/** All files / Not in register — the documents tab's segments. */
export function InvoiceLinkFilter({ value, onChange }: Readonly<FilterProps>) {
  return (
    <SegmentedControl
      aria-label="Register link"
      options={LINK_OPTIONS}
      value={value.unlinkedOnly ? "unlinked" : "all"}
      onValueChange={(next) => onChange({ ...value, unlinkedOnly: next === "unlinked" })}
    />
  )
}

interface InvoiceFiltersProps extends FilterProps {
  /** Only ROOT_ADMIN on the company view sees the branch dropdown. */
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
}: Readonly<InvoiceFiltersProps>) {
  const branchOptions: SelectOption[] = [
    { value: ALL_BRANCHES, label: "All branches" },
    ...branches.map((branch) => ({ value: branch.id, label: branch.name })),
  ]

  const hasActiveFilters =
    Boolean(value.dateFrom) || Boolean(value.dateTo) || Boolean(value.branchId) || value.unlinkedOnly

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <InlineField id="invoice-date-from" label="From date">
        <Input
          id="invoice-date-from"
          type="date"
          className="w-[10.5rem]"
          value={value.dateFrom}
          max={value.dateTo || undefined}
          onChange={(event) => onChange({ ...value, dateFrom: event.target.value })}
        />
      </InlineField>

      <InlineField id="invoice-date-to" label="To date">
        <Input
          id="invoice-date-to"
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

      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={() => onChange(NO_INVOICE_FILTERS)}>
          <X />
          Clear filters
        </Button>
      )}
    </div>
  )
}
