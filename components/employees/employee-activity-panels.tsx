"use client"

import { CalendarPlusIcon, ClipboardCheckIcon, PlaneIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Select } from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { EmptyState } from "@/components/shared/data-states"
import { GlassPanel } from "@/components/shared/glass-panel"
import { AttendanceBadge, LeaveTypeBadge } from "@/components/shared/status-badge"
import { QueryBody } from "@/components/module-kit/query-body"
import { formatDate } from "@/src/lib/format"
import type { AttendanceRecord, LeaveApplication } from "@/src/types/domain"

/** How many of the most recent attendance records the panel lists. */
const RECENT_ATTENDANCE = 14

interface ListQuery<T> {
  data?: T[]
  isLoading: boolean
  isError: boolean
  error: unknown
  refetch: () => unknown
}

/** Leave applications for the chosen year, with a year picker. */
export function LeavePanel({
  query,
  year,
  yearOptions,
  onYearChange,
  onApply,
}: Readonly<{
  query: ListQuery<LeaveApplication>
  year: number
  yearOptions: { label: string; value: string }[]
  onYearChange: (year: number) => void
  onApply: () => void
}>) {
  const leaves = query.data ?? []
  return (
    <GlassPanel
      flush
      title="Leave applications"
      meta={
        <Select
          className="w-28"
          items={yearOptions}
          value={String(year)}
          onValueChange={(value) => onYearChange(Number(value))}
          aria-label="Filter leave by year"
        />
      }
    >
      <QueryBody
        query={query}
        isEmpty={leaves.length === 0}
        empty={
          <EmptyState
            icon={PlaneIcon}
            title={`No leave in ${year}`}
            description="Recorded leave applications will appear here."
            className="m-4"
            action={
              <Button size="sm" onClick={onApply}>
                <CalendarPlusIcon />
                Apply leave
              </Button>
            }
          />
        }
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Type</TableHead>
              <TableHead>From</TableHead>
              <TableHead>To</TableHead>
              <TableHead className="text-right">Days</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {leaves.map((leave) => (
              <TableRow key={leave.id}>
                <TableCell>
                  <LeaveTypeBadge type={leave.leave_type} />
                </TableCell>
                <TableCell>{formatDate(leave.start_date)}</TableCell>
                <TableCell>{formatDate(leave.end_date)}</TableCell>
                <TableCell className="text-right font-medium tabular-nums">{leave.num_days}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </QueryBody>
    </GlassPanel>
  )
}

/** The most recent attendance records, newest first. */
export function AttendancePanel({
  query,
  onRecord,
}: Readonly<{
  query: ListQuery<AttendanceRecord>
  onRecord: () => void
}>) {
  const recent = [...(query.data ?? [])]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, RECENT_ATTENDANCE)

  return (
    <GlassPanel
      flush
      title="Recent attendance"
      meta={
        <Button size="sm" variant="ghost" onClick={onRecord}>
          <ClipboardCheckIcon />
          Record
        </Button>
      }
    >
      <QueryBody
        query={query}
        isEmpty={recent.length === 0}
        empty={
          <EmptyState
            icon={ClipboardCheckIcon}
            title="No attendance records"
            description="Recorded attendance entries will appear here."
            className="m-4"
            action={
              <Button size="sm" onClick={onRecord}>
                <ClipboardCheckIcon />
                Record attendance
              </Button>
            }
          />
        }
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recent.map((record) => (
              <TableRow key={record.id}>
                <TableCell>{formatDate(record.date)}</TableCell>
                <TableCell>
                  <AttendanceBadge status={record.status} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </QueryBody>
    </GlassPanel>
  )
}
