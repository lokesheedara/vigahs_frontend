"use client"

import * as React from "react"
import { AlertCircle, FileText, FileUp } from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import type { AttachMode } from "@/components/invoices/register/document-cell"
import { useLinkInvoiceDocument } from "@/src/hooks/use-invoice-entries"
import { useInvoices } from "@/src/hooks/use-invoices"
import { useUploadInvoice } from "@/src/hooks/use-upload-invoice"
import { getApiErrorMessage } from "@/src/lib/api/errors"
import {
  INVOICE_FILE_ACCEPT,
  formatFileSize,
  formatInvoiceDate,
  validateInvoiceFile,
} from "@/src/lib/invoices/format"
import type { InvoiceEntry } from "@/src/types/invoice-entry"

/** Enough recent unlinked uploads to pick from without paging. */
const PICKER_PAGE_SIZE = 100

export interface AttachTarget {
  entry: InvoiceEntry
  mode: AttachMode
}

interface AttachDocumentDialogProps {
  target: AttachTarget | null
  onOpenChange: (open: boolean) => void
  /** Root admins name the branch on upload/list; branch admins never do. */
  isRoot: boolean
}

interface ModeProps {
  entry: InvoiceEntry
  isRoot: boolean
  isPending: boolean
  onSubmit: (run: () => Promise<unknown>) => void
}

function UploadMode({ entry, isRoot, isPending, onSubmit }: ModeProps) {
  const [file, setFile] = React.useState<File | null>(null)
  const [fileError, setFileError] = React.useState<string | null>(null)
  const upload = useUploadInvoice()
  const link = useLinkInvoiceDocument()

  const pick = (next: File | null) => {
    setFile(next)
    setFileError(next ? validateInvoiceFile(next) : null)
  }

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!file) {
      setFileError("Please choose a file to upload.")
      return
    }
    if (fileError) return
    onSubmit(async () => {
      // The upload carries the line's own date and branch, then is linked.
      const document = await upload.mutateAsync({
        file,
        invoice_date: entry.invoice_date,
        branch_id: isRoot ? entry.branch_id : undefined,
      })
      await link.mutateAsync({ entryId: entry.id, documentId: document.id })
    })
  }

  return (
    <form id="attach-document-form" onSubmit={submit} className="grid gap-2" noValidate>
      <label
        htmlFor="attach-document-file"
        className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-overlay/15 bg-hull-raised px-4 py-5 text-sm transition-colors hover:border-sea/40 hover:bg-sea/[0.04]"
      >
        <FileUp className="size-5 text-sea" />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium text-foreground">
            {file ? file.name : "Choose a PDF or Excel file"}
          </span>
          <span className="text-xs text-muted-foreground">
            {file ? formatFileSize(file.size) : ".pdf, .xls, .xlsx — up to 10 MB"}
          </span>
        </span>
      </label>
      <input
        id="attach-document-file"
        type="file"
        accept={INVOICE_FILE_ACCEPT}
        className="sr-only"
        disabled={isPending}
        onChange={(event) => pick(event.target.files?.[0] ?? null)}
      />
      {fileError && (
        <p className="text-xs text-destructive" role="alert">
          {fileError}
        </p>
      )}
    </form>
  )
}

function LinkMode({ entry, isRoot, isPending, onSubmit }: ModeProps) {
  const [selected, setSelected] = React.useState<string | null>(null)
  const [pickError, setPickError] = React.useState<string | null>(null)
  const link = useLinkInvoiceDocument()
  const documents = useInvoices({
    unlinked: true,
    branch_id: isRoot ? entry.branch_id : undefined,
    page_size: PICKER_PAGE_SIZE,
  })
  const items = documents.data?.items ?? []

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!selected) {
      setPickError("Choose an upload to link.")
      return
    }
    onSubmit(() => link.mutateAsync({ entryId: entry.id, documentId: selected }))
  }

  if (documents.isLoading) {
    return <Skeleton className="h-32 w-full rounded-xl" />
  }
  if (items.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-overlay/15 px-4 py-8 text-center text-sm text-muted-foreground">
        Every upload in this branch is already linked to an invoice.
      </p>
    )
  }

  return (
    <form id="attach-document-form" onSubmit={submit} noValidate>
      <fieldset disabled={isPending} className="grid gap-2">
        <legend className="sr-only">Unlinked uploads</legend>
        <div className="grid max-h-72 gap-1 overflow-y-auto pr-1">
          {items.map((document) => (
            <label
              key={document.id}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm transition-colors",
                selected === document.id
                  ? "border-sea/50 bg-card ring-1 ring-sea/30"
                  : "border-transparent bg-hull-raised hover:bg-overlay/[0.05]",
              )}
            >
              <input
                type="radio"
                name="attach-document"
                value={document.id}
                checked={selected === document.id}
                onChange={() => {
                  setSelected(document.id)
                  setPickError(null)
                }}
                className="accent-[var(--color-sea)]"
              />
              <FileText className="size-4 shrink-0 text-muted-foreground" />
              <span className="min-w-0 flex-1 truncate text-foreground">{document.filename}</span>
              <span className="shrink-0 text-xs text-muted-foreground">
                {formatInvoiceDate(document.invoice_date)}
              </span>
            </label>
          ))}
        </div>
        {pickError && (
          <p className="text-xs text-destructive" role="alert">
            {pickError}
          </p>
        )}
      </fieldset>
    </form>
  )
}

const COPY: Record<AttachMode, { title: string; action: string }> = {
  upload: { title: "Upload a document", action: "Upload and attach" },
  link: { title: "Link an existing upload", action: "Link document" },
}

/** Attach a document to a register line: a new upload, or an unlinked one. */
export function AttachDocumentDialog({ target, onOpenChange, isRoot }: AttachDocumentDialogProps) {
  const [isPending, setIsPending] = React.useState(false)
  const [submitError, setSubmitError] = React.useState<string | null>(null)
  const mode = target?.mode ?? "upload"
  const ModeBody = mode === "upload" ? UploadMode : LinkMode

  const close = () => {
    setSubmitError(null)
    onOpenChange(false)
  }

  const run = async (action: () => Promise<unknown>) => {
    setIsPending(true)
    setSubmitError(null)
    try {
      await action()
      toast.success(`Document attached to invoice ${target?.entry.invoice_no}`)
      close()
    } catch (error) {
      setSubmitError(getApiErrorMessage(error, "Could not attach the document."))
    } finally {
      setIsPending(false)
    }
  }

  return (
    <Dialog
      open={target !== null}
      onOpenChange={(next) => {
        if (!isPending && !next) close()
      }}
    >
      <DialogContent showClose={!isPending} className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{COPY[mode].title}</DialogTitle>
          <DialogDescription>
            For invoice{" "}
            <span className="font-medium text-foreground">{target?.entry.invoice_no}</span>
            {target && ` · ${target.entry.vessel_name}`}
          </DialogDescription>
        </DialogHeader>

        {target && (
          <ModeBody
            key={`${target.entry.id}-${mode}`}
            entry={target.entry}
            isRoot={isRoot}
            isPending={isPending}
            onSubmit={(action) => void run(action)}
          />
        )}

        {submitError && (
          <div
            className="flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
            role="alert"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={close} disabled={isPending}>
            Cancel
          </Button>
          <Button type="submit" form="attach-document-form" disabled={isPending}>
            {isPending && <Spinner />}
            {COPY[mode].action}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
