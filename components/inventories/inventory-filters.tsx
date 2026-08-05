"use client"

import { X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Select, type SelectOption } from "@/components/ui/select"
import type { Branch } from "@/src/types/domain"
import type { InventoryType } from "@/src/types/inventory"

/** Sentinel option values representing "no filter". */
const ALL_TYPES = "__all_types__"
const ALL_BRANCHES = "__all_branches__"

export interface InventoryFiltersValue {
  inventoryTypeId: string | undefined
  branchId: string | undefined
  activeOnly: boolean
}

interface InventoryFiltersProps {
  value: InventoryFiltersValue
  onChange: (value: InventoryFiltersValue) => void
  inventoryTypes: InventoryType[]
  inventoryTypesLoading?: boolean
  /** Only ROOT_ADMIN sees the branch dropdown — an ADMIN is always scoped. */
  showBranchFilter: boolean
  branches?: Branch[]
  branchesLoading?: boolean
}

/** Type, active-only (and, for root, branch) filters for the inventory list. */
export function InventoryFilters({
  value,
  onChange,
  inventoryTypes,
  inventoryTypesLoading,
  showBranchFilter,
  branches,
  branchesLoading,
}: InventoryFiltersProps) {
  const typeOptions: SelectOption[] = [
    { value: ALL_TYPES, label: "All types" },
    ...inventoryTypes.map((type) => ({ value: type.id, label: type.name })),
  ]

  const branchOptions: SelectOption[] = [
    { value: ALL_BRANCHES, label: "All branches" },
    ...(branches ?? []).map((branch) => ({ value: branch.id, label: branch.name })),
  ]

  const hasActiveFilters =
    Boolean(value.inventoryTypeId) || Boolean(value.branchId) || value.activeOnly

  const handleClear = () => {
    onChange({ inventoryTypeId: undefined, branchId: undefined, activeOnly: false })
  }

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="grid gap-1.5">
        <Label htmlFor="inventory-type-filter">Type</Label>
        <Select
          id="inventory-type-filter"
          aria-label="Filter by inventory type"
          className="w-44"
          placeholder={inventoryTypesLoading ? "Loading types…" : "All types"}
          disabled={inventoryTypesLoading}
          items={typeOptions}
          value={value.inventoryTypeId ?? ALL_TYPES}
          onValueChange={(next) =>
            onChange({
              ...value,
              inventoryTypeId: next === ALL_TYPES ? undefined : next,
            })
          }
        />
      </div>

      {showBranchFilter && (
        <div className="grid gap-1.5">
          <Label htmlFor="inventory-branch-filter">Branch</Label>
          <Select
            id="inventory-branch-filter"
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

      <div className="flex h-8 items-center gap-2">
        <Checkbox
          id="inventory-active-only"
          checked={value.activeOnly}
          onCheckedChange={(checked) =>
            onChange({ ...value, activeOnly: checked === true })
          }
        />
        <Label htmlFor="inventory-active-only" className="font-normal">
          Active only
        </Label>
      </div>

      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={handleClear}>
          <X />
          Clear filters
        </Button>
      )}
    </div>
  )
}
