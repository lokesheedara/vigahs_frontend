// types/domain.ts
//
// Domain models mirroring the Vigahs backend OpenAPI schema. UUIDs and
// dates are represented as strings (ISO 8601 for date-times, `YYYY-MM-DD`
// for plain dates) exactly as the API returns them.

import type { CurrencyCode } from "@/src/lib/currency";

import type { UserRole } from "./auth";

/* -------------------------------------------------------------------------- */
/* Branches                                                                   */
/* -------------------------------------------------------------------------- */

export interface Branch {
  id: string;
  name: string;
  address: string;
  /** ISO 4217 code every amount in this branch is recorded in. */
  currency: CurrencyCode;
  is_active: boolean;
  created_at: string;
}

export interface BranchCreate {
  name: string;
  address: string;
  currency?: CurrencyCode;
}

export interface BranchUpdate {
  name?: string;
  address?: string;
  currency?: CurrencyCode;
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

/**
 * The standard training courses, in register-column order. This is the one
 * place they are defined: the form, table, detail page and CSV export all read
 * it, so adding one is a one-line change here (plus the backend `TrainingCode`
 * enum). A crew member may also hold any other course, typed in by name.
 */
export const TRAININGS = [
  { code: "WAH", label: "WAH" },
  { code: "WAH_S", label: "WAH (S)" },
  { code: "FIRE_WATCH", label: "Fire Watch" },
  { code: "PGD", label: "PGD" },
  { code: "WSQ_RIGGER_SIGNAL", label: "WSQ (Rigger & Signal)" },
  { code: "LIFTING_SUPERVISOR", label: "Lifting Sup." },
  { code: "HSE_LEADERSHIP", label: "HSE Leadership" },
] as const;

export type TrainingCode = (typeof TRAININGS)[number]["code"];

/** One training course held, with its card details. */
export interface TrainingRecord {
  /** A `TrainingCode` for a standard course, or the name of any other course. */
  course: string;
  card_no: string | null;
  /** YYYY-MM-DD */
  issue_date: string | null;
  /** YYYY-MM-DD */
  expiry_date: string | null;
}

/** Crew-register data: identity, work pass, passport, safety cards, trainings. */
export interface EmployeeProfile {
  email: string | null;
  nationality: string | null;
  handphone: string | null;
  /** Date of application, `YYYY-MM-DD`. */
  application_date: string | null;
  date_of_birth: string | null;
  fin_no: string | null;
  work_permit_no: string | null;
  work_permit_issue_date: string | null;
  work_permit_expiry: string | null;
  passport_no: string | null;
  passport_issue_date: string | null;
  passport_expiry: string | null;
  cg_pass_date: string | null;
  security_bond_expiry: string | null;
  /** SSSC/SSIC issue date. */
  ssic_issue_date: string | null;
  ssic_g_no: string | null;
  ssic_expiry: string | null;
  ssic_h_no: string | null;
  ssic_h_expiry: string | null;
  /** Decimal-as-string, in the branch's currency. */
  hourly_rate: string | null;
  /** Decimal-as-string, in the branch's currency. */
  daily_rate: string | null;
  trainings: TrainingRecord[];
}

export interface Employee extends EmployeeProfile {
  id: string;
  full_name: string;
  branch_id: string;
  /** Set to the day the record was added; anchors the first leave allocation. */
  joining_date: string;
  is_active: boolean;
  created_at: string;
}

export interface EmployeeCreate extends Partial<EmployeeProfile> {
  full_name: string;
  branch_id: string;
  joining_date?: string | null;
}

/** Partial update: omitted fields keep their value, `null` clears an optional one. */
export interface EmployeeUpdate extends Partial<EmployeeProfile> {
  full_name?: string;
  joining_date?: string;
  is_active?: boolean;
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
