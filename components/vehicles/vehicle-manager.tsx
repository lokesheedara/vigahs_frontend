"use client"

import * as React from "react"
import { PlusIcon, Truck } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { EmptyState, ErrorState, TableSkeleton } from "@/components/shared/data-states"
import { ScopeLockChip } from "@/components/shared/scope-lock-chip"
import {
  AssetFilters,
  NO_ASSET_FILTERS,
  type AssetFiltersValue,
} from "@/components/module-kit/asset-filters"
import { KpiRow } from "@/components/module-kit/kpi-row"
import { TileGridSkeleton } from "@/components/module-kit/item-tile"
import { ListPagination } from "@/components/module-kit/list-pagination"
import { ListCount, ListPanel, ListToolbar } from "@/components/module-kit/list-panel"
import { ViewToggle, type ViewMode } from "@/components/module-kit/view-toggle"
import { useVehicleKpis } from "@/components/vehicles/use-vehicle-kpis"
import { DeleteVehicleDialog } from "@/components/vehicles/delete-vehicle-dialog"
import type { VehicleRowActions } from "@/components/vehicles/vehicle-actions-menu"
import { VehicleFormDialog } from "@/components/vehicles/vehicle-form-dialog"
import { VehicleGrid } from "@/components/vehicles/vehicle-grid"
import { VEHICLE_COLUMNS, VehicleTable } from "@/components/vehicles/vehicle-table"
import { useBranches } from "@/src/hooks/use-branches"
import { useBranchControls, resolveListBranchId } from "@/src/hooks/use-branch-controls"
import { useCreateIntent } from "@/src/hooks/use-create-intent"
import { useVehicleTypes } from "@/src/hooks/use-vehicle-types"
import { useDeleteVehicle, useVehicles } from "@/src/hooks/use-vehicles"
import { getApiErrorMessage } from "@/src/lib/api/errors"
import { typeNameLookup } from "@/src/lib/format"
import type { Vehicle, VehicleListParams } from "@/src/types/vehicle"

const DEFAULT_PAGE_SIZE = 20

interface VehicleResultsProps extends VehicleRowActions {
  view: ViewMode
  vehicles: Vehicle[]
  isLoading: boolean
  typeName: (vehicleTypeId: string) => string
}

/** Loading, empty, or the fleet as cards or a table. */
function VehicleResults({ view, vehicles, isLoading, typeName, ...actions }: VehicleResultsProps) {
  if (isLoading) {
    return view === "grid" ? <TileGridSkeleton /> : <TableSkeleton headers={VEHICLE_COLUMNS} />
  }
  if (vehicles.length === 0) {
    return (
      <EmptyState
        icon={Truck}
        title="No vehicles found"
        description="Try adjusting the filters, or register a vehicle."
      />
    )
  }
  return view === "grid" ? (
    <VehicleGrid vehicles={vehicles} typeName={typeName} {...actions} />
  ) : (
    <VehicleTable vehicles={vehicles} typeName={typeName} {...actions} />
  )
}

/**
 * The vehicles page body: KPI cards, then the fleet (cards or table) with its
 * filters, and the register / edit / delete dialogs. ROOT_ADMIN can filter and
 * register across every branch; a branch ADMIN is scoped server-side to their
 * own and never sees a branch control.
 */
export function VehicleManager() {
  const controls = useBranchControls()
  const { scope, lockedBranchId, showBranchControls } = controls
  const isRoot = scope.isRoot

  // Only ROOT_ADMIN needs branches (for the filter + the register selector).
  const { data: branches = [], isLoading: branchesLoading } = useBranches(isRoot)

  // All types (including inactive ones) so existing vehicles' types still
  // resolve to a name; only active types can be assigned to a vehicle.
  const allTypesQuery = useVehicleTypes(false)
  const activeTypesQuery = useVehicleTypes(true)

  const [filters, setFilters] = React.useState<AssetFiltersValue>(NO_ASSET_FILTERS)
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(DEFAULT_PAGE_SIZE)
  const [view, setView] = React.useState<ViewMode>("grid")
  const [registerOpen, setRegisterOpen] = React.useState(false)
  const [editTarget, setEditTarget] = React.useState<Vehicle | null>(null)
  const [deleteTarget, setDeleteTarget] = React.useState<Vehicle | null>(null)

  // Create requests from the command palette or the sidebar's quick create.
  useCreateIntent("vehicle", () => setRegisterOpen(true))

  // While locked to a branch, a branch filter chosen earlier no longer applies.
  const visibleFilters = showBranchControls ? filters : { ...filters, branchId: undefined }
  const lockedBranchName = branches.find((branch) => branch.id === lockedBranchId)?.name

  // Pinned to the viewed branch while a root admin views as one; otherwise
  // the root-only filter applies. Branch admins are scoped by the server.
  const branchId = resolveListBranchId(controls, filters.branchId)
  const listParams: VehicleListParams = {
    vehicle_type_id: filters.typeId,
    branch_id: branchId,
    active_only: filters.activeOnly ? true : undefined,
    page,
    page_size: pageSize,
  }

  const vehiclesQuery = useVehicles(listParams)
  const kpis = useVehicleKpis(branchId)
  const data = vehiclesQuery.data

  const deleteVehicle = useDeleteVehicle({
    onSuccess: () => {
      toast.success("Vehicle deleted")
      setDeleteTarget(null)
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not delete the vehicle."))
      setDeleteTarget(null)
    },
  })

  // Changing a filter or the page size should return to the first page.
  const handleFiltersChange = (next: AssetFiltersValue) => {
    setFilters(next)
    setPage(1)
  }

  const handlePageSizeChange = (next: number) => {
    setPageSize(next)
    setPage(1)
  }

  const typeName = React.useMemo(
    () => typeNameLookup(allTypesQuery.data),
    [allTypesQuery.data],
  )

  const total = data?.total ?? 0
  const isInitialLoading = vehiclesQuery.isLoading
  const isError = vehiclesQuery.isError && !data
  const showPager = !isError && total > 0

  return (
    <div className="flex flex-col gap-6">
      <KpiRow label="Fleet at a glance" items={kpis} />

      <ListPanel
        label="Vehicles list"
        toolbar={
          <ListToolbar
            actions={
              <>
                <ViewToggle value={view} onChange={setView} />
                <Button onClick={() => setRegisterOpen(true)}>
                  <PlusIcon />
                  Register vehicle
                </Button>
              </>
            }
          >
            {lockedBranchId && <ScopeLockChip branchName={lockedBranchName} />}
            <AssetFilters
              value={visibleFilters}
              onChange={handleFiltersChange}
              typeNoun="vehicle type"
              types={allTypesQuery.data ?? []}
              typesLoading={allTypesQuery.isLoading}
              showBranchFilter={showBranchControls}
              branches={branches}
              branchesLoading={branchesLoading}
            />
          </ListToolbar>
        }
        footer={
          showPager && (
            <ListPagination
              page={data?.page ?? page}
              pages={data?.pages ?? 0}
              total={total}
              pageSize={data?.page_size ?? pageSize}
              onPageChange={setPage}
              onPageSizeChange={handlePageSizeChange}
              emptyLabel="No vehicles"
              disabled={isInitialLoading}
            />
          )
        }
      >
        {isError ? (
          <ErrorState error={vehiclesQuery.error} onRetry={() => vehiclesQuery.refetch()} />
        ) : (
          <div className="flex flex-col gap-4">
            <ListCount value={isInitialLoading ? null : total} singular="vehicle" plural="vehicles" />
            <VehicleResults
              view={view}
              vehicles={data?.items ?? []}
              isLoading={isInitialLoading}
              typeName={typeName}
              onEdit={setEditTarget}
              onDelete={setDeleteTarget}
            />
          </div>
        )}
      </ListPanel>

      <VehicleFormDialog
        open={registerOpen}
        onOpenChange={setRegisterOpen}
        vehicleTypes={activeTypesQuery.data ?? []}
        vehicleTypesLoading={activeTypesQuery.isLoading}
        showBranchSelector={isRoot}
        branches={branches}
        branchesLoading={branchesLoading}
        lockedBranchId={lockedBranchId}
      />

      <VehicleFormDialog
        open={editTarget !== null}
        onOpenChange={(open) => {
          if (!open) setEditTarget(null)
        }}
        vehicle={editTarget ?? undefined}
        vehicleTypes={activeTypesQuery.data ?? []}
        vehicleTypesLoading={activeTypesQuery.isLoading}
        showBranchSelector={isRoot}
        branches={branches}
        branchesLoading={branchesLoading}
      />

      <DeleteVehicleDialog
        vehicle={deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        onConfirm={() => {
          if (deleteTarget) deleteVehicle.mutate(deleteTarget.id)
        }}
        isDeleting={deleteVehicle.isPending}
      />
    </div>
  )
}
