"use client"

import { Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { Vehicle } from "@/src/types/vehicle"

interface DeleteVehicleDialogProps {
  /** The vehicle pending deletion, or null when the dialog is closed. */
  vehicle: Vehicle | null
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
  isDeleting: boolean
}

/**
 * Confirmation dialog for deleting a vehicle. This is a hard delete — the record
 * is removed outright rather than deactivated — so the copy says so and the user
 * must confirm explicitly.
 */
export function DeleteVehicleDialog({
  vehicle,
  onOpenChange,
  onConfirm,
  isDeleting,
}: DeleteVehicleDialogProps) {
  return (
    <Dialog
      open={vehicle !== null}
      onOpenChange={(open) => {
        // Don't allow closing mid-request.
        if (isDeleting) return
        onOpenChange(open)
      }}
    >
      <DialogContent showClose={!isDeleting} className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Delete vehicle</DialogTitle>
          <DialogDescription>
            This permanently deletes{" "}
            <span className="font-medium text-foreground">
              {vehicle?.registration_number}
            </span>{" "}
            and its EMI and inspection details. This is a hard delete, not a
            deactivation, and it cannot be undone — to keep the record but take the
            vehicle out of service, edit it and clear{" "}
            <span className="font-medium text-foreground">Vehicle is active</span>{" "}
            instead.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <DialogClose
            render={
              <Button variant="outline" disabled={isDeleting}>
                Cancel
              </Button>
            }
          />
          <Button variant="destructive" onClick={onConfirm} disabled={isDeleting}>
            {isDeleting && <Loader2 className="animate-spin" />}
            {isDeleting ? "Deleting…" : "Delete vehicle"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
