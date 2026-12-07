"use client"

import Link from "next/link"
import { MoreHorizontalIcon, Paperclip, PencilIcon, Receipt, Trash2, Wallet } from "lucide-react"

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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { EmptyState } from "@/components/shared/data-states"
import { EntryTypeBadge } from "@/components/petty-cash/entry-type-badge"
import { formatDate } from "@/src/lib/format"
import { formatSignedAmount } from "@/src/lib/petty-cash/format"
import type { PettyCashEntry } from "@/src/types/petty-cash"

const COLUMN_COUNT = 7

interface PettyCashTableProps {
  entries: PettyCashEntry[]
  isLoading: boolean
  /** Resolves a `branch_id` to its name; only rendered for ROOT_ADMIN. */
  branchName?: (branchId: string) => string | undefined
  showBranch: boolean
  onEdit: (entry: PettyCashEntry) => void
  onDelete: (entry: PettyCashEntry) => void
}

type RowProps = Pick<PettyCashTableProps, "branchName" | "showBranch" | "onEdit" | "onDelete">

function PettyCashRow({
  entry,
  branchName,
  showBranch,
  onEdit,
  onDelete,
}: RowProps & { entry: PettyCashEntry }) {
  return (
    <TableRow>
      <TableCell className="font-medium whitespace-nowrap">
        <Link
          href={`/petty-cash/${entry.id}`}
          className="text-foreground hover:text-sea"
        >
          {formatDate(entry.entry_date)}
        </Link>
      </TableCell>
      <TableCell>
        <EntryTypeBadge entryType={entry.entry_type} />
      </TableCell>
      {/* Signed for readability: the stored amount is always positive and
          the direction lives in entry_type. */}
      <TableCell
        className={cn(
          "text-right font-medium tabular-nums",
          entry.entry_type === "CREDIT" ? "text-ok" : "text-foreground",
        )}
      >
        {formatSignedAmount(entry.entry_type, entry.amount)}
      </TableCell>
      <TableCell className="text-muted-foreground">
        {entry.category || "—"}
      </TableCell>
      <TableCell className="max-w-xs">
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="truncate" title={entry.description ?? undefined}>
            {entry.description || "—"}
          </span>
          {entry.receipt_filename && (
            <Paperclip
              className="size-3.5 shrink-0 text-muted-foreground"
              role="img"
              aria-label="Receipt attached"
            >
              <title>Receipt attached</title>
            </Paperclip>
          )}
        </span>
      </TableCell>
      {showBranch && (
        <TableCell className="text-muted-foreground">
          {branchName?.(entry.branch_id) ?? "—"}
        </TableCell>
      )}
      <TableCell>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Actions for the ${formatDate(entry.entry_date)} entry`}
              />
            }
          >
            <MoreHorizontalIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem render={<Link href={`/petty-cash/${entry.id}`} />}>
              <Receipt />
              View details
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEdit(entry)}>
              <PencilIcon />
              Correct entry
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => onDelete(entry)}
            >
              <Trash2 />
              Delete entry
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  )
}

/** Skeleton rows, the empty state, or the ledger rows. */
function PettyCashBody({
  entries,
  isLoading,
  columnCount,
  ...rowProps
}: RowProps & Pick<PettyCashTableProps, "entries" | "isLoading"> & { columnCount: number }) {
  if (isLoading) return <PettyCashTableSkeleton columnCount={columnCount} />
  if (entries.length === 0) {
    return (
      <TableRow className="hover:bg-transparent">
        <TableCell colSpan={columnCount} className="p-0">
          <EmptyState
            icon={Wallet}
            title="No petty cash entries found"
            description="Try adjusting the filters, or record a movement."
            className="border-0"
          />
        </TableCell>
      </TableRow>
    )
  }
  return (
    <>
      {entries.map((entry) => (
        <PettyCashRow key={entry.id} entry={entry} {...rowProps} />
      ))}
    </>
  )
}

/** The petty cash ledger: date, direction, signed amount, category, notes. */
export function PettyCashTable({
  entries,
  isLoading,
  branchName,
  showBranch,
  onEdit,
  onDelete,
}: PettyCashTableProps) {
  const columnCount = showBranch ? COLUMN_COUNT : COLUMN_COUNT - 1

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Date</TableHead>
          <TableHead>Movement</TableHead>
          <TableHead className="text-right">Amount</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>Description</TableHead>
          {showBranch && <TableHead>Branch</TableHead>}
          <TableHead className="w-10">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <PettyCashBody
          entries={entries}
          isLoading={isLoading}
          columnCount={columnCount}
          branchName={branchName}
          showBranch={showBranch}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </TableBody>
    </Table>
  )
}

/** Skeleton width per column: amount right-aligned, description wider. */
function skeletonWidth(column: number, columnCount: number): string {
  if (column === columnCount - 1) return "size-7 rounded-md"
  if (column === 2) return "ml-auto w-20"
  if (column === 4) return "w-40"
  return "w-24"
}

function PettyCashTableSkeleton({ columnCount }: { columnCount: number }) {
  return (
    <>
      {Array.from({ length: 6 }).map((_, row) => (
        <TableRow key={row} className="hover:bg-transparent">
          {Array.from({ length: columnCount }).map((_, column) => (
            <TableCell key={column}>
              <Skeleton className={cn("h-4", skeletonWidth(column, columnCount))} />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  )
}
