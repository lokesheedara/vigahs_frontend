"use client"

import { MoreHorizontalIcon, PencilIcon, ReceiptText, Trash2 } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { DocumentCell, type DocumentActions } from "@/components/invoices/register/document-cell"
import { compareDecimals } from "@/src/lib/decimal"
import { useCurrency } from "@/src/hooks/use-currency"
import { formatMoney } from "@/src/lib/format"
import { formatInvoiceDate } from "@/src/lib/invoices/format"
import type { InvoiceEntry, InvoiceRegisterTotals } from "@/src/types/invoice-entry"

/** Date, inv no, vessel, 3 money columns, document, actions. */
const BASE_COLUMNS = 8
const MONEY_CELL = "text-right tabular-nums"
const SKELETON_ROWS = 6

interface RegisterTableProps extends DocumentActions {
  year: number
  entries: InvoiceEntry[]
  totals: InvoiceRegisterTotals | undefined
  isLoading: boolean
  /** Root company view: add a Branch column. */
  showBranch: boolean
  branchName: (branchId: string) => string | undefined
  /** Search is active — changes the empty-state copy. */
  isFiltered: boolean
  downloadingId?: string
  onEdit: (entry: InvoiceEntry) => void
  onDelete: (entry: InvoiceEntry) => void
}

/** Money cells in the pinned "Total {year}" row. */
const TOTAL_CELL = "px-4 py-3.5 text-[0.9375rem] font-medium"

/** A zero credit note reads as a dash, like a ledger. */
function CreditNoteValue({ value, currency }: { value: string; currency: string | null }) {
  if (compareDecimals(value, "0") === 0) {
    return <span className="text-muted-foreground/60">—</span>
  }
  return <span className="text-caution">{formatMoney(value, currency)}</span>
}

interface RegisterRowProps extends DocumentActions {
  entry: InvoiceEntry
  showBranch: boolean
  branchName: (branchId: string) => string | undefined
  isDownloading: boolean
  onEdit: (entry: InvoiceEntry) => void
  onDelete: (entry: InvoiceEntry) => void
}

function RegisterRow({
  entry,
  showBranch,
  branchName,
  isDownloading,
  onEdit,
  onDelete,
  ...documentActions
}: RegisterRowProps) {
  const currency = useCurrency().currencyOf(entry.branch_id)
  return (
    <TableRow className="group">
      <TableCell className="text-muted-foreground">{formatInvoiceDate(entry.invoice_date)}</TableCell>
      <TableCell className="font-medium text-foreground">{entry.invoice_no}</TableCell>
      <TableCell className="max-w-[16rem]">
        <span className="block truncate" title={entry.vessel_name}>
          {entry.vessel_name}
        </span>
      </TableCell>
      {showBranch && (
        <TableCell className="text-muted-foreground">{branchName(entry.branch_id) ?? "—"}</TableCell>
      )}
      <TableCell className={MONEY_CELL}>{formatMoney(entry.amount, currency)}</TableCell>
      <TableCell className={MONEY_CELL}>
        <CreditNoteValue value={entry.credit_note} currency={currency} />
      </TableCell>
      <TableCell className={cn(MONEY_CELL, "font-medium text-foreground")}>
        {formatMoney(entry.settlement_amount, currency)}
      </TableCell>
      <TableCell className="text-center">
        <DocumentCell entry={entry} isDownloading={isDownloading} {...documentActions} />
      </TableCell>
      <TableCell className="w-10 pr-3">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                className="opacity-70 transition-opacity group-hover:opacity-100"
                aria-label={`Actions for invoice ${entry.invoice_no}`}
              />
            }
          >
            <MoreHorizontalIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => onEdit(entry)}>
              <PencilIcon />
              Edit invoice
            </DropdownMenuItem>
            <DropdownMenuItem variant="destructive" onClick={() => onDelete(entry)}>
              <Trash2 />
              Delete invoice
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  )
}

function SkeletonRows({ columnCount }: { columnCount: number }) {
  return (
    <>
      {Array.from({ length: SKELETON_ROWS }, (_, row) => (
        <TableRow key={row} className="hover:bg-transparent">
          {Array.from({ length: columnCount }, (_, column) => (
            <TableCell key={column}>
              <Skeleton className="h-4 w-full max-w-24" />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  )
}

function EmptyRow({
  columnCount,
  year,
  isFiltered,
}: {
  columnCount: number
  year: number
  isFiltered: boolean
}) {
  return (
    <TableRow className="hover:bg-transparent">
      <TableCell colSpan={columnCount} className="py-14 text-center whitespace-normal">
        <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-sea/10 text-sea ring-1 ring-sea/20">
          <ReceiptText className="size-5" />
        </span>
        <p className="mt-3 text-sm font-medium">
          {isFiltered ? "No invoices match your search" : `No invoices in ${year} yet`}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {isFiltered
            ? "Try another invoice number or vessel name."
            : "Add an entry, or upload an invoice and add it to the register."}
        </p>
      </TableCell>
    </TableRow>
  )
}

function TotalsFooter({
  year,
  totals,
  labelSpan,
}: {
  year: number
  totals: InvoiceRegisterTotals
  labelSpan: number
}) {
  const currency = useCurrency().scopeCurrency
  return (
    <tfoot className="sticky bottom-0 z-10 bg-hull-raised">
      <tr>
        <th scope="row" colSpan={labelSpan} className="px-4 py-3 text-left font-normal">
          <span className="text-sm font-medium text-foreground">Total {year}</span>
          <span className="ml-2 text-xs text-muted-foreground">
            {totals.count} {totals.count === 1 ? "invoice" : "invoices"}
          </span>
        </th>
        <td className={cn(MONEY_CELL, TOTAL_CELL, "text-sea")}>
          {formatMoney(totals.amount, currency)}
        </td>
        <td className={cn(MONEY_CELL, TOTAL_CELL, "text-caution")}>
          {formatMoney(totals.credit_note, currency)}
        </td>
        <td className={cn(MONEY_CELL, TOTAL_CELL, "text-foreground")}>
          {formatMoney(totals.settlement, currency)}
        </td>
        <td colSpan={2} />
      </tr>
    </tfoot>
  )
}

/**
 * One year of the register. The header and the "Total {year}" row stay pinned
 * while the rows scroll, as in a finance ledger.
 */
export function RegisterTable({
  year,
  entries,
  totals,
  isLoading,
  showBranch,
  branchName,
  isFiltered,
  downloadingId,
  onEdit,
  onDelete,
  ...documentActions
}: RegisterTableProps) {
  const columnCount = showBranch ? BASE_COLUMNS + 1 : BASE_COLUMNS
  const labelSpan = showBranch ? 4 : 3
  const showFooter = !isLoading && totals !== undefined && entries.length > 0

  const renderBody = () => {
    if (isLoading) return <SkeletonRows columnCount={columnCount} />
    if (entries.length === 0) {
      return <EmptyRow columnCount={columnCount} year={year} isFiltered={isFiltered} />
    }
    return entries.map((entry) => (
      <RegisterRow
        key={entry.id}
        entry={entry}
        showBranch={showBranch}
        branchName={branchName}
        isDownloading={downloadingId === entry.document_id}
        onEdit={onEdit}
        onDelete={onDelete}
        {...documentActions}
      />
    ))
  }

  return (
    <div className="max-h-[min(70vh,46rem)] overflow-auto">
      <table className="w-full caption-bottom text-sm tabular-nums">
        <caption className="sr-only">Invoice register for {year}</caption>
        <TableHeader className="sticky top-0 z-10 bg-card">
          <TableRow>
            <TableHead scope="col">Date</TableHead>
            <TableHead scope="col">Inv no</TableHead>
            <TableHead scope="col">Vessel name</TableHead>
            {showBranch && <TableHead scope="col">Branch</TableHead>}
            <TableHead scope="col" className="text-right">Inv amount</TableHead>
            <TableHead scope="col" className="text-right">Credit note</TableHead>
            <TableHead scope="col" className="text-right">After settlement amount</TableHead>
            <TableHead scope="col" className="text-center">Document</TableHead>
            <TableHead scope="col" className="w-10">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>{renderBody()}</TableBody>
        {showFooter && <TotalsFooter year={year} totals={totals} labelSpan={labelSpan} />}
      </table>
    </div>
  )
}
