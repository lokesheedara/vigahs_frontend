"use client"

import { X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Select, type SelectOption } from "@/components/ui/select"
import type { Branch } from "@/src/types/domain"
import type { VehicleType } from "@/src/types/vehicle"

/** Sentinel option values representing "no filter". */
const ALL_TYPES = "__all_types__"
const ALL_BRANCHES = "__all_branches__"

export interface VehicleFiltersValue {
  vehicleTypeId: string | undefined
  branchId: string | undefined
  activeOnly: boolean
}

interface VehicleFiltersProps {
  value: VehicleFiltersValue
  onChange: (value: VehicleFiltersValue) => void
  vehicleTypes: VehicleType[]
  vehicleTypesLoading?: boolean
  /** Only ROOT_ADMIN sees the branch dropdown — an ADMIN is always scoped. */
  showBranchFilter: boolean
  branches?: Branch[]
  branchesLoading?: boolean
}

/** Type, active-only (and, for root, branch) filters for the vehicle list. */
export function VehicleFilters({
  value,
  onChange,
  vehicleTypes,
  vehicleTypesLoading,
  showBranchFilter,
  branches,
  branchesLoading,
}: VehicleFiltersProps) {
  const typeOptions: SelectOption[] = [
    { value: ALL_TYPES, label: "All types" },
    ...vehicleTypes.map((type) => ({ value: type.id, label: type.name })),
  ]

  const branchOptions: SelectOption[] = [
    { value: ALL_BRANCHES, label: "All branches" },
    ...(branches ?? []).map((branch) => ({ value: branch.id, label: branch.name })),
  ]

  const hasActiveFilters =
    Boolean(value.vehicleTypeId) || Boolean(value.branchId) || value.activeOnly

  const handleClear = () => {
    onChange({ vehicleTypeId: undefined, branchId: undefined, activeOnly: false })
  }

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="grid gap-1.5">
        <Label htmlFor="vehicle-type-filter">Type</Label>
        <Select
          id="vehicle-type-filter"
          aria-label="Filter by vehicle type"
          className="w-44"
          placeholder={vehicleTypesLoading ? "Loading types…" : "All types"}
          disabled={vehicleTypesLoading}
          items={typeOptions}
          value={value.vehicleTypeId ?? ALL_TYPES}
          onValueChange={(next) =>
            onChange({
              ...value,
              vehicleTypeId: next === ALL_TYPES ? undefined : next,
            })
          }
        />
      </div>

      {showBranchFilter && (
        <div className="grid gap-1.5">
          <Label htmlFor="vehicle-branch-filter">Branch</Label>
          <Select
            id="vehicle-branch-filter"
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
          id="vehicle-active-only"
          checked={value.activeOnly}
          onCheckedChange={(checked) =>
            onChange({ ...value, activeOnly: checked === true })
          }
        />
        <Label htmlFor="vehicle-active-only" className="font-normal">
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
