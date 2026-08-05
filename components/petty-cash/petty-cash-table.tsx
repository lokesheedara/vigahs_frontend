"use client"

import Link from "next/link"
import { MoreHorizontalIcon, PencilIcon, Receipt, Trash2, Wallet } from "lucide-react"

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
          <TableHead className="w-10" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {isLoading ? (
          <PettyCashTableSkeleton columnCount={columnCount} />
        ) : entries.length === 0 ? (
          <TableRow className="hover:bg-transparent">
            <TableCell colSpan={columnCount} className="py-14 text-center">
              <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <Wallet className="size-5" />
              </span>
              <p className="mt-3 text-sm font-medium">No petty cash entries found</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Try adjusting the filters, or record a movement.
              </p>
            </TableCell>
          </TableRow>
        ) : (
          entries.map((entry) => (
            <TableRow key={entry.id}>
              <TableCell className="font-medium whitespace-nowrap">
                <Link
                  href={`/petty-cash/${entry.id}`}
                  className="text-foreground hover:underline"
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
                  entry.entry_type === "CREDIT"
                    ? "text-emerald-600 dark:text-emerald-300"
                    : "text-foreground",
                )}
              >
                {formatSignedAmount(entry.entry_type, entry.amount)}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {entry.category || "—"}
              </TableCell>
              <TableCell className="max-w-xs">
                <span className="block truncate" title={entry.description ?? undefined}>
                  {entry.description || "—"}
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
          ))
        )}
      </TableBody>
    </Table>
  )
}

function PettyCashTableSkeleton({ columnCount }: { columnCount: number }) {
  return (
    <>
      {Array.from({ length: 6 }).map((_, row) => (
        <TableRow key={row} className="hover:bg-transparent">
          {Array.from({ length: columnCount }).map((_, column) => (
            <TableCell key={column}>
              <Skeleton
                className={cn(
                  "h-4",
                  column === 2 ? "ml-auto w-20" : column === 4 ? "w-40" : "w-24",
                  column === columnCount - 1 && "size-7 w-7 rounded-md",
                )}
              />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  )
}
