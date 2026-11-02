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
import type { Vehicle } from "@/src/types/vehicle"

export interface VehicleRowActions {
  onEdit: (vehicle: Vehicle) => void
  onDelete: (vehicle: Vehicle) => void
}

/** "…" menu for one vehicle: view, edit, delete. Shared by the grid and table. */
export function VehicleActionsMenu({
  vehicle,
  onEdit,
  onDelete,
}: VehicleRowActions & { vehicle: Vehicle }) {
  return (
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
  )
}
