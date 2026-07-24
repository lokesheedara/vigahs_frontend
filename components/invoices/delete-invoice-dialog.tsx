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
import type { Invoice } from "@/src/types/invoice"

interface DeleteInvoiceDialogProps {
  /** The invoice pending deletion, or null when the dialog is closed. */
  invoice: Invoice | null
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
  isDeleting: boolean
}

/**
 * Confirmation dialog for deleting an invoice. Deletion is irreversible, so the
 * user must explicitly confirm.
 */
export function DeleteInvoiceDialog({
  invoice,
  onOpenChange,
  onConfirm,
  isDeleting,
}: DeleteInvoiceDialogProps) {
  return (
    <Dialog
      open={invoice !== null}
      onOpenChange={(open) => {
        // Don't allow closing mid-request.
        if (isDeleting) return
        onOpenChange(open)
      }}
    >
      <DialogContent showCloseButton={!isDeleting} className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Delete invoice</DialogTitle>
          <DialogDescription>
            This permanently deletes{" "}
            <span className="font-medium text-foreground">
              {invoice?.filename}
            </span>
            . This action cannot be undone.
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
          <Button
            variant="destructive"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting && <Loader2 className="animate-spin" />}
            {isDeleting ? "Deleting…" : "Delete invoice"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
