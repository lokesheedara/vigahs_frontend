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
import type { InvoiceEntry } from "@/src/types/invoice-entry"

interface DeleteEntryDialogProps {
  /** The line pending deletion, or null when closed. */
  entry: InvoiceEntry | null
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
  isDeleting: boolean
}

/** Confirm removing a register line. A linked upload is kept. */
export function DeleteEntryDialog({
  entry,
  onOpenChange,
  onConfirm,
  isDeleting,
}: DeleteEntryDialogProps) {
  return (
    <Dialog
      open={entry !== null}
      onOpenChange={(open) => {
        if (!isDeleting) onOpenChange(open)
      }}
    >
      <DialogContent showClose={!isDeleting} className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Delete invoice {entry?.invoice_no}</DialogTitle>
          <DialogDescription>
            This removes the line for{" "}
            <span className="font-medium text-foreground">{entry?.vessel_name}</span> from the
            register and its yearly totals.
            {entry?.document && " The attached file stays under Documents."} This cannot be
            undone.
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
            {isDeleting ? "Deleting…" : "Delete invoice"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
