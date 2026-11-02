"use client"

import { Download, FileText, Loader2, ReceiptText, Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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

interface InvoiceTableProps {
  invoices: Invoice[]
  onDownload: (invoice: Invoice) => void
  onDelete: (invoice: Invoice) => void
  /** id of the invoice currently downloading, if any. */
  downloadingId?: string
}

/** Column headers, also used for the loading skeleton. */
export const INVOICE_COLUMNS = [
  "File",
  "Type",
  "Invoice date",
  "Size",
  "Description",
  "Register",
  "Uploaded",
]

const MUTED_NOWRAP = "whitespace-nowrap text-muted-foreground"

type RowActions = Pick<InvoiceTableProps, "onDownload" | "onDelete">

function InvoiceRow({
  invoice,
  isDownloading,
  onDownload,
  onDelete,
}: Readonly<RowActions & { invoice: Invoice; isDownloading: boolean }>) {
  return (
    <TableRow className="group">
      <TableCell className="max-w-[16rem] font-medium">
        <span className="flex min-w-0 items-center gap-2">
          <FileText className="size-4 shrink-0 text-muted-foreground" />
          <span className="truncate" title={invoice.filename}>
            {invoice.filename}
          </span>
        </span>
      </TableCell>
      <TableCell>
        <FileTypeBadge fileType={invoice.file_type} />
      </TableCell>
      <TableCell className="whitespace-nowrap">
        {formatInvoiceDate(invoice.invoice_date)}
      </TableCell>
      <TableCell className={`${MUTED_NOWRAP} tabular-nums`}>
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
      <TableCell>
        <RegisterLink invoice={invoice} />
      </TableCell>
      <TableCell className={MUTED_NOWRAP}>
        {formatTimestamp(invoice.created_at)}
      </TableCell>
      <TableCell>
        <div className="flex items-center justify-end gap-1 text-muted-foreground">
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
            className="hover:text-destructive"
            onClick={() => onDelete(invoice)}
          >
            <Trash2 />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  )
}

/** Uploaded invoice files: name, type, dates, register link and actions. */
export function InvoiceTable({
  invoices,
  onDownload,
  onDelete,
  downloadingId,
}: Readonly<InvoiceTableProps>) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {INVOICE_COLUMNS.map((label) => (
            <TableHead key={label}>{label}</TableHead>
          ))}
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {invoices.map((invoice) => (
          <InvoiceRow
            key={invoice.id}
            invoice={invoice}
            isDownloading={downloadingId === invoice.id}
            onDownload={onDownload}
            onDelete={onDelete}
          />
        ))}
      </TableBody>
    </Table>
  )
}
/** The register line this upload backs, or a dash when it backs none. */
function RegisterLink({ invoice }: Readonly<{ invoice: Invoice }>) {
  if (!invoice.linked_entry) {
    return <span className="text-muted-foreground">—</span>
  }
  return (
    <Badge variant="info" title="Linked to this invoice in the register">
      <ReceiptText />
      {invoice.linked_entry.invoice_no}
    </Badge>
  )
}
