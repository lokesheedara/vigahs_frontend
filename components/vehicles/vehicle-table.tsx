"use client"

import Link from "next/link"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ActiveBadge } from "@/components/shared/status-badge"
import { VehicleActionsMenu, type VehicleRowActions } from "@/components/vehicles/vehicle-actions-menu"
import { useCurrency } from "@/src/hooks/use-currency"
import { formatDate, formatMakeModel } from "@/src/lib/format"
import type { Vehicle } from "@/src/types/vehicle"

const COLUMNS = [
  { label: "Vehicle number" },
  { label: "Type" },
  { label: "Make / model" },
  { label: "Monthly installment", numeric: true },
  { label: "Loan remaining", numeric: true },
  { label: "Last inspection" },
  { label: "Status" },
]

/** Column headers, also used for the loading skeleton. */
export const VEHICLE_COLUMNS = COLUMNS.map((column) => column.label)

const MUTED_CELL = "text-muted-foreground"
const NUMBER_CELL = "text-right tabular-nums"

interface VehicleTableProps extends VehicleRowActions {
  vehicles: Vehicle[]
  /** Resolves a `vehicle_type_id` to its name (the list only carries the id). */
  typeName: (vehicleTypeId: string) => string
}

/** The fleet as a table — the list half of the grid / list toggle. */
export function VehicleTable({ vehicles, typeName, ...actions }: VehicleTableProps) {
  const { money } = useCurrency()
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {COLUMNS.map((column) => (
            <TableHead key={column.label} className={column.numeric ? "text-right" : undefined}>
              {column.label}
            </TableHead>
          ))}
          <TableHead className="w-10">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {vehicles.map((vehicle) => (
          <TableRow key={vehicle.id}>
            <TableCell className="font-medium">
              <Link href={`/vehicles/${vehicle.id}`} className="text-foreground hover:text-sea">
                {vehicle.registration_number}
              </Link>
            </TableCell>
            <TableCell className={`${MUTED_CELL} capitalize`}>
              {typeName(vehicle.vehicle_type_id)}
            </TableCell>
            <TableCell>{formatMakeModel(vehicle.make, vehicle.model)}</TableCell>
            <TableCell className={NUMBER_CELL}>{money(vehicle.monthly_installment, vehicle.branch_id)}</TableCell>
            <TableCell className={NUMBER_CELL}>{money(vehicle.loan_remaining, vehicle.branch_id)}</TableCell>
            <TableCell className={MUTED_CELL}>
              {vehicle.last_inspection_date ? formatDate(vehicle.last_inspection_date) : "—"}
            </TableCell>
            <TableCell>
              <ActiveBadge active={vehicle.is_active} />
            </TableCell>
            <TableCell>
              <VehicleActionsMenu vehicle={vehicle} {...actions} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
