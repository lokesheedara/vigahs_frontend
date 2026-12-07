"use client"

import * as React from "react"
import { Camera, Download, Eye, FileText, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Spinner } from "@/components/ui/spinner"
import { GlassPanel } from "@/components/shared/glass-panel"
import { ErrorState } from "@/components/shared/data-states"
import {
  useDeletePettyCashReceipt,
  usePettyCashReceiptFile,
  useUploadPettyCashReceipt,
} from "@/src/hooks/use-petty-cash"
import { fetchPettyCashReceipt } from "@/src/lib/api/petty-cash"
import { getApiErrorMessage } from "@/src/lib/api/errors"
import { formatFileSize } from "@/src/lib/invoices/format"
import { saveBlobToDisk } from "@/src/lib/invoices/download"
import {
  RECEIPT_FILE_ACCEPT,
  receiptPreviewKind,
  validateReceiptFile,
} from "@/src/lib/petty-cash/receipt"
import type { PettyCashEntry } from "@/src/types/petty-cash"

/**
 * Shows a fetched receipt. The object URL is set on the element directly and
 * revoked when the blob changes or the view unmounts, so no URL leaks and none
 * is revoked while still on screen.
 */
function BlobView({ blob, kind, title }: { blob: Blob; kind: "image" | "pdf"; title: string }) {
  const imageRef = React.useRef<HTMLImageElement>(null)
  const frameRef = React.useRef<HTMLIFrameElement>(null)

  React.useEffect(() => {
    const url = URL.createObjectURL(blob)
    const element = kind === "image" ? imageRef.current : frameRef.current
    if (element) element.src = url
    return () => URL.revokeObjectURL(url)
  }, [blob, kind])

  if (kind === "image") {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- a local blob URL, not an optimisable asset
      <img
        ref={imageRef}
        alt={title}
        className="mx-auto max-h-[70vh] w-auto rounded-lg object-contain"
      />
    )
  }
  return <iframe ref={frameRef} title={title} className="h-[70vh] w-full rounded-lg border border-input" />
}

function ReceiptPreviewDialog({
  entry,
  open,
  onOpenChange,
  onDownload,
  isDownloading,
}: {
  entry: PettyCashEntry
  open: boolean
  onOpenChange: (open: boolean) => void
  onDownload: () => void
  isDownloading: boolean
}) {
  const kind = receiptPreviewKind(entry.receipt_content_type)
  const fileQuery = usePettyCashReceiptFile(entry, open && kind !== null)
  const blob = fileQuery.data?.blob

  let body: React.ReactNode
  if (kind === null) {
    body = (
      <p className="py-10 text-center text-sm text-muted-foreground">
        This file type can&apos;t be previewed in the browser. Download it to view.
      </p>
    )
  } else if (fileQuery.isError) {
    body = <ErrorState error={fileQuery.error} onRetry={() => fileQuery.refetch()} />
  } else if (!blob) {
    body = (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    )
  } else {
    body = <BlobView blob={blob} kind={kind} title={`Receipt ${entry.receipt_filename ?? ""}`} />
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Receipt</DialogTitle>
          <DialogDescription className="truncate">{entry.receipt_filename}</DialogDescription>
        </DialogHeader>
        {body}
        <DialogFooter>
          <Button variant="outline" onClick={onDownload} disabled={isDownloading}>
            {isDownloading ? <Spinner /> : <Download />}
            Download
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/**
 * The receipt attached to a petty cash entry: view, download, replace or
 * remove it, or upload one when there is none.
 */
export function ReceiptPanel({ entry }: { entry: PettyCashEntry }) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [previewOpen, setPreviewOpen] = React.useState(false)
  const [isDownloading, setIsDownloading] = React.useState(false)
  const hasReceipt = entry.receipt_filename !== null

  const upload = useUploadPettyCashReceipt({
    onSuccess: () => toast.success(hasReceipt ? "Receipt replaced" : "Receipt attached"),
    onError: (error) => toast.error(getApiErrorMessage(error, "Could not upload the receipt.")),
  })
  const remove = useDeletePettyCashReceipt({
    onSuccess: () => {
      setPreviewOpen(false)
      toast.success("Receipt removed")
    },
    onError: (error) => toast.error(getApiErrorMessage(error, "Could not remove the receipt.")),
  })
  const busy = upload.isPending || remove.isPending

  const onPicked = (file: File | null) => {
    if (inputRef.current) inputRef.current.value = ""
    if (!file) return
    const problem = validateReceiptFile(file)
    if (problem) {
      toast.error(problem)
      return
    }
    upload.mutate({ id: entry.id, file })
  }

  const download = async () => {
    setIsDownloading(true)
    try {
      saveBlobToDisk(await fetchPettyCashReceipt(entry.id))
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not download the receipt."))
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <GlassPanel title="Receipt" className="lg:max-w-2xl">
      <input
        ref={inputRef}
        type="file"
        accept={RECEIPT_FILE_ACCEPT}
        className="sr-only"
        aria-label={hasReceipt ? "Replace receipt file" : "Receipt file"}
        onChange={(event) => onPicked(event.target.files?.[0] ?? null)}
      />
      {hasReceipt ? (
        <div className="flex flex-col gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <FileText className="size-5 shrink-0 text-muted-foreground" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{entry.receipt_filename}</p>
              <p className="text-xs text-muted-foreground">
                {entry.receipt_size !== null ? formatFileSize(entry.receipt_size) : ""}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => setPreviewOpen(true)} disabled={busy}>
              <Eye />
              View
            </Button>
            <Button size="sm" variant="outline" onClick={download} disabled={busy || isDownloading}>
              {isDownloading ? <Spinner /> : <Download />}
              Download
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
            >
              {upload.isPending ? <Spinner /> : <Camera />}
              Replace
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="text-destructive"
              onClick={() => remove.mutate(entry.id)}
              disabled={busy}
            >
              {remove.isPending ? <Spinner /> : <Trash2 />}
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-start gap-3">
          <p className="text-sm text-muted-foreground">
            No receipt attached. Add a PDF or a photo of the bill, up to 10 MB.
          </p>
          <Button size="sm" onClick={() => inputRef.current?.click()} disabled={busy}>
            {upload.isPending ? <Spinner /> : <Camera />}
            Upload receipt
          </Button>
        </div>
      )}

      {hasReceipt && (
        <ReceiptPreviewDialog
          entry={entry}
          open={previewOpen}
          onOpenChange={setPreviewOpen}
          onDownload={download}
          isDownloading={isDownloading}
        />
      )}
    </GlassPanel>
  )
}
