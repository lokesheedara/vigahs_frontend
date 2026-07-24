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

export function AttendanceBadge({ status }: { status: AttendanceStatus }) {
  const variant =
    status === "PRESENT" ? "success" : status === "ABSENT" ? "destructive" : "warning"
  return <Badge variant={variant}>{ATTENDANCE_STATUS_LABELS[status]}</Badge>
}
