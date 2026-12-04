import { Badge } from "@/components/ui/badge"
import {
  ATTENDANCE_STATUS_LABELS,
  LEAVE_TYPE_LABELS,
  type AttendanceStatus,
  type LeaveType,
} from "@/src/types/domain"

/** Active / Inactive pill for any `is_active` entity. */
export function ActiveBadge({ active }: { active: boolean }) {
  return (
    <Badge variant={active ? "success" : "secondary"}>
      {active ? "Active" : "Inactive"}
    </Badge>
  )
}

export function LeaveTypeBadge({ type }: { type: LeaveType }) {
  return (
    <Badge variant={type === "ANNUAL" ? "info" : "warning"}>
      {LEAVE_TYPE_LABELS[type]}
    </Badge>
  )
}

const ATTENDANCE_VARIANT: Partial<Record<AttendanceStatus, "success" | "destructive">> = {
  PRESENT: "success",
  ABSENT: "destructive",
}

export function AttendanceBadge({ status }: { status: AttendanceStatus }) {
  return <Badge variant={ATTENDANCE_VARIANT[status] ?? "warning"}>{ATTENDANCE_STATUS_LABELS[status]}</Badge>
}
