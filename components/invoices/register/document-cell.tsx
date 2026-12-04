"use client"

import { Download, Link2, Loader2, Paperclip, Unlink, Upload } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { InvoiceEntry } from "@/src/types/invoice-entry"

/** How a document gets attached to a register line. */
export type AttachMode = "upload" | "link"

export interface DocumentActions {
  onDownload: (entry: InvoiceEntry) => void
  onUnlink: (entry: InvoiceEntry) => void
  onAttach: (entry: InvoiceEntry, mode: AttachMode) => void
}

interface DocumentCellProps extends DocumentActions {
  entry: InvoiceEntry
  isDownloading: boolean
}

/**
 * The paperclip column: download or unlink the linked upload, or attach one —
 * a new file, or an existing upload not yet linked to any line.
 */
export function DocumentCell({
  entry,
  isDownloading,
  onDownload,
  onUnlink,
  onAttach,
}: DocumentCellProps) {
  const document = entry.document

  if (!document) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="xs"
              className="text-muted-foreground"
              aria-label={`Attach a document to invoice ${entry.invoice_no}`}
            />
          }
        >
          <Paperclip />
          Attach
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onClick={() => onAttach(entry, "upload")}>
            <Upload />
            Upload a file…
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onAttach(entry, "link")}>
            <Link2 />
            Link an existing upload…
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-sea hover:text-sea"
            aria-label={`Document for invoice ${entry.invoice_no}: ${document.filename}`}
            title={document.filename}
          />
        }
      >
        {isDownloading ? <Loader2 className="animate-spin" /> : <Paperclip />}
      </DropdownMenuTrigger>
      <DropdownMenuContent className="max-w-72">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="truncate">{document.filename}</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => onDownload(entry)} disabled={isDownloading}>
            <Download />
            Download
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={() => onUnlink(entry)}>
          <Unlink />
          Unlink document
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
