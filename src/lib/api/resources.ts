// lib/api/resources.ts
//
// Thin, typed wrappers over the API client for every domain resource. These
// are the single source of truth for request/response shapes and are consumed
// exclusively through the React Query hooks in `src/hooks/`.

import { apiClient } from "./client";
import type { CurrencyCode } from "@/src/lib/currency";
import { API_ENDPOINTS } from "./endpoints";
import type {
  Admin,
  AdminCreate,
  AdminUpdate,
  AttendanceQueryParams,
  AttendanceRecord,
  AttendanceRecordCreate,
  Branch,
  BranchCreate,
  BranchUpdate,
  Employee,
  EmployeeCreate,
  EmployeeUpdate,
  EmployeeListParams,
  LeaveAllocationUpdate,
  LeaveApplication,
  LeaveApplicationCreate,
  LeaveBalance,
  PasswordReset,
} from "@/src/types/domain";

/* ----------------------------- Branches ---------------------------------- */

export const branchesApi = {
  list: () => apiClient.get<Branch[]>(API_ENDPOINTS.BRANCHES.ROOT),
  get: (id: string) => apiClient.get<Branch>(API_ENDPOINTS.BRANCHES.byId(id)),
  create: (data: BranchCreate) =>
    apiClient.post<Branch>(API_ENDPOINTS.BRANCHES.ROOT, data),
  update: (id: string, data: BranchUpdate) =>
    apiClient.patch<Branch>(API_ENDPOINTS.BRANCHES.byId(id), data),
  /** Any admin of the branch (or root) may change its currency. */
  setCurrency: (id: string, currency: CurrencyCode) =>
    apiClient.put<Branch>(API_ENDPOINTS.BRANCHES.currency(id), { currency }),
};

/* ------------------------------ Admins ------------------------------------ */

export const adminsApi = {
  list: () => apiClient.get<Admin[]>(API_ENDPOINTS.ADMINS.ROOT),
  get: (id: string) => apiClient.get<Admin>(API_ENDPOINTS.ADMINS.byId(id)),
  create: (data: AdminCreate) =>
    apiClient.post<Admin>(API_ENDPOINTS.ADMINS.ROOT, data),
  update: (id: string, data: AdminUpdate) =>
    apiClient.patch<Admin>(API_ENDPOINTS.ADMINS.byId(id), data),
  resetPassword: (id: string, data: PasswordReset) =>
    apiClient.post<void>(API_ENDPOINTS.ADMINS.resetPassword(id), data),
};

/* ----------------------------- Employees ---------------------------------- */

export const employeesApi = {
  list: (params: EmployeeListParams = {}) =>
    apiClient.get<Employee[]>(API_ENDPOINTS.EMPLOYEES.ROOT, {
      params: {
        ...(params.branch_id ? { branch_id: params.branch_id } : {}),
        ...(params.active_only ? { active_only: true } : {}),
      },
    }),
  get: (employeeId: string) =>
    apiClient.get<Employee>(API_ENDPOINTS.EMPLOYEES.detail(employeeId)),
  create: (data: EmployeeCreate) =>
    apiClient.post<Employee>(API_ENDPOINTS.EMPLOYEES.ROOT, data),
  update: (employeeId: string, data: EmployeeUpdate) =>
    apiClient.patch<Employee>(API_ENDPOINTS.EMPLOYEES.detail(employeeId), data),
};

/* ------------------------------- Leaves ----------------------------------- */

export const leavesApi = {
  list: (employeeId: string, year?: number) =>
    apiClient.get<LeaveApplication[]>(API_ENDPOINTS.EMPLOYEES.leaves(employeeId), {
      params: year ? { year } : undefined,
    }),
  apply: (employeeId: string, data: LeaveApplicationCreate) =>
    apiClient.post<LeaveApplication>(
      API_ENDPOINTS.EMPLOYEES.leaves(employeeId),
      data,
    ),
  balance: (employeeId: string, year?: number) =>
    apiClient.get<LeaveBalance>(API_ENDPOINTS.EMPLOYEES.leaveBalance(employeeId), {
      params: year ? { year } : undefined,
    }),
  updateAllocation: (employeeId: string, year: number, data: LeaveAllocationUpdate) =>
    apiClient.put<void>(
      API_ENDPOINTS.EMPLOYEES.leaveAllocation(employeeId, year),
      data,
    ),
};

/* ----------------------------- Attendance --------------------------------- */

export const attendanceApi = {
  list: (employeeId: string, params: AttendanceQueryParams = {}) =>
    apiClient.get<AttendanceRecord[]>(
      API_ENDPOINTS.EMPLOYEES.attendance(employeeId),
      {
        params: {
          ...(params.start_date ? { start_date: params.start_date } : {}),
          ...(params.end_date ? { end_date: params.end_date } : {}),
        },
      },
    ),
  record: (employeeId: string, data: AttendanceRecordCreate) =>
    apiClient.post<AttendanceRecord>(
      API_ENDPOINTS.EMPLOYEES.attendance(employeeId),
      data,
    ),
};
