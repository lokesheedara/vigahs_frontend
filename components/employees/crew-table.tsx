import * as React from "react"
import Link from "next/link"

import { TooltipProvider } from "@/components/ui/tooltip"
import { Badge } from "@/components/ui/badge"
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { CrewCellValue } from "@/components/employees/crew-cell"
import {
  columnGroupSpans,
  groupStartIds,
  type CrewColumn,
} from "@/components/employees/crew-columns"
import type { CrewGroup, CrewRow } from "@/components/employees/crew-register"
import { cn } from "@/lib/utils"

const GROUP_ROW_HEIGHT = "h-8"
const NO_WIDTH = "w-12 min-w-12 max-w-12"
const NAME_OFFSET = "left-12"
const STICKY_BG = "bg-card group-hover:bg-hull-raised"
const DIVIDER = "border-l border-border"
const EDGE_SHADOW = "shadow-[inset_-1px_0_0_var(--color-border)]"

interface CrewTableProps {
  groups: readonly CrewGroup[]
  /** Columns after No / Name, already filtered by group visibility. */
  columns: readonly CrewColumn[]
  today: Date
}

function isTraining(column: CrewColumn): boolean {
  return column.kind === "training"
}

function CrewTableHeader({
  columns,
  starts,
}: {
  columns: readonly CrewColumn[]
  starts: ReadonlySet<string>
}) {
  const spans = columnGroupSpans(columns)
  const stickyHead = "sticky z-20 bg-card"
  return (
    <TableHeader>
      <TableRow className="hover:bg-transparent">
        <TableHead
          rowSpan={2}
          className={cn(stickyHead, "top-0 left-0 z-30 align-bottom", NO_WIDTH)}
        >
          No
        </TableHead>
        <TableHead
          rowSpan={2}
          className={cn(stickyHead, "top-0 z-30 min-w-56 align-bottom", NAME_OFFSET, EDGE_SHADOW)}
        >
          Name
        </TableHead>
        {spans.map((group) => (
          <TableHead
            key={group.id}
            colSpan={group.span}
            className={cn(
              stickyHead,
              "top-0 text-xs font-medium text-sea",
              GROUP_ROW_HEIGHT,
              DIVIDER,
            )}
          >
            {group.label}
          </TableHead>
        ))}
      </TableRow>
      <TableRow className="hover:bg-transparent">
        {columns.map((column) => (
          <TableHead
            key={column.id}
            className={cn(
              stickyHead,
              "top-8 h-10 px-3",
              starts.has(column.id) && DIVIDER,
              isTraining(column) && "w-24 min-w-24 text-center whitespace-normal leading-tight",
            )}
          >
            {column.header}
          </TableHead>
        ))}
      </TableRow>
    </TableHeader>
  )
}

function NationalityRow({ group, colSpan }: { group: CrewGroup; colSpan: number }) {
  return (
    <TableRow className="border-0 bg-hull-raised hover:bg-hull-raised">
      <TableCell colSpan={colSpan} className="py-1.5">
        {/* Stays pinned while the wide table scrolls sideways. */}
        <div className="sticky left-4 flex w-fit items-center gap-2">
          <span className="text-xs font-medium text-foreground">
            {group.nationality}
          </span>
          <span className="text-xs text-muted-foreground tabular-nums">{group.rows.length}</span>
        </div>
      </TableCell>
    </TableRow>
  )
}

function CrewDataRow({
  row,
  columns,
  starts,
  today,
}: {
  row: CrewRow
  columns: readonly CrewColumn[]
  starts: ReadonlySet<string>
  today: Date
}) {
  const { employee } = row
  return (
    <TableRow className="group">
      <TableCell
        className={cn("sticky left-0 z-10 px-3 py-2 text-muted-foreground", STICKY_BG, NO_WIDTH)}
      >
        {row.no}
      </TableCell>
      <TableCell className={cn("sticky z-10 px-3 py-2", STICKY_BG, NAME_OFFSET, EDGE_SHADOW)}>
        <Link
          href={`/employees/${employee.id}`}
          className="font-medium text-foreground hover:text-sea hover:underline"
        >
          {employee.full_name}
        </Link>
        {!employee.is_active && (
          <Badge variant="secondary" className="ml-2">
            Inactive
          </Badge>
        )}
      </TableCell>
      {columns.map((column) => (
        <TableCell
          key={column.id}
          className={cn(
            "px-3 py-2 text-[0.8125rem]",
            starts.has(column.id) && DIVIDER,
            isTraining(column) && "text-center",
          )}
        >
          <CrewCellValue column={column} employee={employee} today={today} />
        </TableCell>
      ))}
    </TableRow>
  )
}

/**
 * The crew register: workers grouped under nationality header rows, sticky
 * No + Name columns and sticky two-tier headers inside one scroll area.
 */
export function CrewTable({ groups, columns, today }: CrewTableProps) {
  const starts = React.useMemo(() => groupStartIds(columns), [columns])
  const totalColumns = columns.length + 2

  return (
    <TooltipProvider>
      <div className="max-h-[calc(100dvh-18rem)] min-h-64 overflow-auto">
        <table className="w-full min-w-max caption-bottom text-sm tabular-nums">
          <CrewTableHeader columns={columns} starts={starts} />
          <TableBody>
            {groups.map((group) => (
              <React.Fragment key={group.nationality}>
                <NationalityRow group={group} colSpan={totalColumns} />
                {group.rows.map((row) => (
                  <CrewDataRow
                    key={row.employee.id}
                    row={row}
                    columns={columns}
                    starts={starts}
                    today={today}
                  />
                ))}
              </React.Fragment>
            ))}
          </TableBody>
        </table>
      </div>
    </TooltipProvider>
  )
}
