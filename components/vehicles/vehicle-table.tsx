"use client"

import Link from "next/link"
import { MoreHorizontalIcon, PencilIcon, Trash2, Truck } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ActiveBadge } from "@/components/shared/status-badge"
import { formatDate } from "@/src/lib/format"
import { formatEmiAmount, formatMakeModel } from "@/src/lib/vehicles/format"
import type { Vehicle } from "@/src/types/vehicle"

const COLUMN_COUNT = 8

interface VehicleTableProps {
  vehicles: Vehicle[]
  isLoading: boolean
  /** Resolves a `vehicle_type_id` to its name (the list only carries the id). */
  typeName: (vehicleTypeId: string) => string
  onEdit: (vehicle: Vehicle) => void
  onDelete: (vehicle: Vehicle) => void
}

export function VehicleTable({
  vehicles,
  isLoading,
  typeName,
  onEdit,
  onDelete,
}: VehicleTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Registration</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Make / model</TableHead>
          <TableHead className="text-right">EMI / month</TableHead>
          <TableHead className="text-right">EMIs left</TableHead>
          <TableHead>Last inspection</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="w-10" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {isLoading ? (
          <VehicleTableSkeleton />
        ) : vehicles.length === 0 ? (
          <TableRow className="hover:bg-transparent">
            <TableCell colSpan={COLUMN_COUNT} className="py-14 text-center">
              <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <Truck className="size-5" />
              </span>
              <p className="mt-3 text-sm font-medium">No vehicles found</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Try adjusting the filters, or register a vehicle.
              </p>
            </TableCell>
          </TableRow>
        ) : (
          vehicles.map((vehicle) => (
            <TableRow key={vehicle.id}>
              <TableCell className="font-medium">
                <Link
                  href={`/vehicles/${vehicle.id}`}
                  className="text-foreground hover:underline"
                >
                  {vehicle.registration_number}
                </Link>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {typeName(vehicle.vehicle_type_id)}
              </TableCell>
              <TableCell>{formatMakeModel(vehicle.make, vehicle.model)}</TableCell>
              <TableCell className="text-right tabular-nums">
                {formatEmiAmount(vehicle.emi_per_month)}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {vehicle.emis_remaining ?? "—"}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {vehicle.last_inspection_date
                  ? formatDate(vehicle.last_inspection_date)
                  : "—"}
              </TableCell>
              <TableCell>
                <ActiveBadge active={vehicle.is_active} />
              </TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Actions for ${vehicle.registration_number}`}
                      />
                    }
                  >
                    <MoreHorizontalIcon />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem render={<Link href={`/vehicles/${vehicle.id}`} />}>
                      <Truck />
                      View details
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onEdit(vehicle)}>
                      <PencilIcon />
                      Edit vehicle
                    </DropdownMenuItem>
                    <DropdownMenuItem variant="destructive" onClick={() => onDelete(vehicle)}>
                      <Trash2 />
                      Delete vehicle
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  )
}

function VehicleTableSkeleton() {
  return (
    <>
      {Array.from({ length: 6 }).map((_, index) => (
        <TableRow key={index} className="hover:bg-transparent">
          <TableCell>
            <Skeleton className="h-4 w-28" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-16" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-32" />
          </TableCell>
          <TableCell>
            <Skeleton className="ml-auto h-4 w-20" />
          </TableCell>
          <TableCell>
            <Skeleton className="ml-auto h-4 w-8" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-24" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-5 w-16 rounded-md" />
          </TableCell>
          <TableCell>
            <Skeleton className="size-7 rounded-md" />
          </TableCell>
        </TableRow>
      ))}
    </>
  )
}
