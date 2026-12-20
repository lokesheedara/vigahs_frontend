"use client"

import { Truck } from "lucide-react"

import { InspectionProgress } from "@/components/module-kit/inspection-progress"
import { ItemTile, TILE_GRID, TileFact } from "@/components/module-kit/item-tile"
import { ActiveBadge } from "@/components/shared/status-badge"
import { VehicleActionsMenu, type VehicleRowActions } from "@/components/vehicles/vehicle-actions-menu"
import { useCurrency } from "@/src/hooks/use-currency"
import { formatMakeModel } from "@/src/lib/format"
import type { Vehicle } from "@/src/types/vehicle"

interface VehicleGridProps extends VehicleRowActions {
  vehicles: Vehicle[]
  typeName: (vehicleTypeId: string) => string
}

/** The fleet as cards: registration, type, inspection cycle and EMI facts. */
export function VehicleGrid({ vehicles, typeName, ...actions }: VehicleGridProps) {
  const { money } = useCurrency()
  return (
    <ul className={TILE_GRID}>
      {vehicles.map((vehicle) => (
        <li key={vehicle.id} className="flex">
          <ItemTile
            icon={Truck}
            title={vehicle.registration_number}
            subtitle={
              <>
                <span className="capitalize">{typeName(vehicle.vehicle_type_id)}</span>
                {" · "}
                {formatMakeModel(vehicle.make, vehicle.model)}
              </>
            }
            status={<ActiveBadge active={vehicle.is_active} />}
            muted={!vehicle.is_active}
            href={`/vehicles/${vehicle.id}`}
            openLabel={`Open ${vehicle.registration_number}`}
            actions={<VehicleActionsMenu vehicle={vehicle} {...actions} />}
            facts={
              <>
                <TileFact label="Monthly installment">{money(vehicle.monthly_installment, vehicle.branch_id)}</TileFact>
                <TileFact label="Loan remaining">{money(vehicle.loan_remaining, vehicle.branch_id)}</TileFact>
              </>
            }
          >
            <InspectionProgress lastInspection={vehicle.last_inspection_date} />
          </ItemTile>
        </li>
      ))}
    </ul>
  )
}
