"use client"

import { Download, Loader2, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { FileTypeBadge } from "@/components/invoices/file-type-badge"
import { formatFileSize, formatInvoiceDate, formatTimestamp } from "@/src/lib/invoices/format"
import type { Invoice } from "@/src/types/invoice"

const COLUMN_COUNT = 7

interface InvoiceTableProps {
  invoices: Invoice[]
  isLoading: boolean
  onDownload: (invoice: Invoice) => void
  onDelete: (invoice: Invoice) => void
  /** id of the invoice currently downloading, if any. */
  downloadingId?: string
}

export function InvoiceTable({
  invoices,
  isLoading,
  onDownload,
  onDelete,
  downloadingId,
}: InvoiceTableProps) {
  return (
    <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40 hover:bg-muted/40">
            <TableHead>File</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Invoice date</TableHead>
            <TableHead>Size</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Uploaded</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <InvoiceTableSkeleton />
          ) : invoices.length === 0 ? (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={COLUMN_COUNT} className="h-32 text-center">
                <p className="text-sm font-medium">No invoices found</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Try adjusting the filters, or upload a new invoice.
                </p>
              </TableCell>
            </TableRow>
          ) : (
            invoices.map((invoice) => {
              const isDownloading = downloadingId === invoice.id
              return (
                <TableRow key={invoice.id}>
                  <TableCell className="max-w-[16rem] font-medium">
                    <span className="block truncate" title={invoice.filename}>
                      {invoice.filename}
                    </span>
                  </TableCell>
                  <TableCell>
                    <FileTypeBadge fileType={invoice.file_type} />
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {formatInvoiceDate(invoice.invoice_date)}
                  </TableCell>
                  <TableCell className="whitespace-nowrap tabular-nums">
                    {formatFileSize(invoice.file_size)}
                  </TableCell>
                  <TableCell className="max-w-[18rem]">
                    {invoice.description ? (
                      <span className="block truncate" title={invoice.description}>
                        {invoice.description}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    {formatTimestamp(invoice.created_at)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Download ${invoice.filename}`}
                        title="Download"
                        disabled={isDownloading}
                        onClick={() => onDownload(invoice)}
                      >
                        {isDownloading ? (
                          <Loader2 className="animate-spin" />
                        ) : (
                          <Download />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Delete ${invoice.filename}`}
                        title="Delete"
                        className="text-muted-foreground hover:text-destructive"
                        onClick={() => onDelete(invoice)}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )
            })
          )}
        </TableBody>
      </Table>
    </div>
  )
}

function InvoiceTableSkeleton() {
  return (
    <>
      {Array.from({ length: 6 }).map((_, index) => (
        <TableRow key={index} className="hover:bg-transparent">
          <TableCell>
            <Skeleton className="h-4 w-40" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-5 w-16 rounded-md" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-24" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-14" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-48" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-28" />
          </TableCell>
          <TableCell>
            <div className="flex justify-end gap-1">
              <Skeleton className="size-7 rounded-md" />
              <Skeleton className="size-7 rounded-md" />
            </div>
          </TableCell>
        </TableRow>
      ))}
    </>
  )
}
