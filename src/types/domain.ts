// types/domain.ts
//
// Domain models mirroring the Vigahs backend OpenAPI schema. UUIDs and
// dates are represented as strings (ISO 8601 for date-times, `YYYY-MM-DD`
// for plain dates) exactly as the API returns them.

import type { UserRole } from "./auth";

/* -------------------------------------------------------------------------- */
/* Branches                                                                   */
/* -------------------------------------------------------------------------- */

export interface Branch {
  id: string;
  name: string;
  address: string;
  is_active: boolean;
  created_at: string;
}

export interface BranchCreate {
  name: string;
  address: string;
}

export interface BranchUpdate {
  name?: string;
  address?: string;
  is_active?: boolean;
}

/* -------------------------------------------------------------------------- */
/* Admins                                                                     */
/* -------------------------------------------------------------------------- */

export interface Admin {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  branch_id: string | null;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
}

export interface AdminCreate {
  email: string;
  full_name: string;
  password: string;
  branch_id: string;
}

export interface AdminUpdate {
  full_name?: string;
  is_active?: boolean;
  branch_id?: string;
}

export interface PasswordReset {
  new_password: string;
}

/* -------------------------------------------------------------------------- */
/* Employees                                                                  */
/* -------------------------------------------------------------------------- */

export interface Employee {
  id: string;
  full_name: string;
  email: string;
  branch_id: string;
  joining_date: string;
  is_active: boolean;
  created_at: string;
}

export interface EmployeeCreate {
  full_name: string;
  email: string;
  branch_id: string;
  joining_date?: string | null;
}

export interface EmployeeListParams {
  branch_id?: string;
  active_only?: boolean;
}

/* -------------------------------------------------------------------------- */
/* Leaves                                                                     */
/* -------------------------------------------------------------------------- */

export type LeaveType = "ANNUAL" | "MC";

export const LeaveType = {
  ANNUAL: "ANNUAL",
  MC: "MC",
} as const satisfies Record<LeaveType, LeaveType>;

export const LEAVE_TYPE_LABELS: Record<LeaveType, string> = {
  ANNUAL: "Annual Leave",
  MC: "Medical Leave",
};

export interface LeaveApplication {
  id: string;
  employee_id: string;
  leave_type: LeaveType;
  start_date: string;
  end_date: string;
  num_days: number;
  created_at: string;
}

export interface LeaveApplicationCreate {
  leave_type: LeaveType;
  start_date: string;
  end_date: string;
}

export interface LeaveBalance {
  year: number;
  allocation: number;
  used: number;
  remaining: number;
}

export interface LeaveAllocationUpdate {
  total_days: number;
}

/* -------------------------------------------------------------------------- */
/* Attendance                                                                 */
/* -------------------------------------------------------------------------- */

export type AttendanceStatus = "PRESENT" | "ABSENT" | "ON_LEAVE";

export const AttendanceStatus = {
  PRESENT: "PRESENT",
  ABSENT: "ABSENT",
  ON_LEAVE: "ON_LEAVE",
} as const satisfies Record<AttendanceStatus, AttendanceStatus>;

export const ATTENDANCE_STATUS_LABELS: Record<AttendanceStatus, string> = {
  PRESENT: "Present",
  ABSENT: "Absent",
  ON_LEAVE: "On Leave",
};

export interface AttendanceRecord {
  id: string;
  employee_id: string;
  date: string;
  status: AttendanceStatus;
  created_at: string;
  updated_at: string | null;
}

export interface AttendanceRecordCreate {
  date: string;
  status: AttendanceStatus;
}

export interface AttendanceQueryParams {
  start_date?: string;
  end_date?: string;
}
