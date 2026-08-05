// lib/api/query-keys.ts
//
// Centralized React Query key factory. Keeping keys in one place makes cache
// invalidation predictable and avoids stringly-typed drift across hooks.

import type { InventoryItemListParams } from "@/src/types/inventory";
import type { InvoiceListParams } from "@/src/types/invoice";
import type {
  PettyCashBalanceParams,
  PettyCashEntryListParams,
} from "@/src/types/petty-cash";
import type { VehicleListParams } from "@/src/types/vehicle";

export const queryKeys = {
  /** Current authenticated admin (GET /auth/me). */
  currentUser: ["auth", "me"] as const,
  branches: {
    all: ["branches"] as const,
    list: () => [...queryKeys.branches.all, "list"] as const,
    detail: (id: string) => [...queryKeys.branches.all, "detail", id] as const,
  },
  admins: {
    all: ["admins"] as const,
    list: () => [...queryKeys.admins.all, "list"] as const,
    detail: (id: string) => [...queryKeys.admins.all, "detail", id] as const,
  },
  employees: {
    all: ["employees"] as const,
    list: (branchId?: string, activeOnly?: boolean) =>
      [...queryKeys.employees.all, "list", { branchId: branchId ?? null, activeOnly: activeOnly ?? false }] as const,
    detail: (id: string) => [...queryKeys.employees.all, "detail", id] as const,
  },
  leaves: {
    all: ["leaves"] as const,
    list: (employeeId: string, year?: number) =>
      [...queryKeys.leaves.all, employeeId, "list", year ?? "all"] as const,
    balance: (employeeId: string, year?: number) =>
      [...queryKeys.leaves.all, employeeId, "balance", year ?? "current"] as const,
  },
  attendance: {
    all: ["attendance"] as const,
    list: (employeeId: string, start?: string, end?: string) =>
      [...queryKeys.attendance.all, employeeId, { start: start ?? null, end: end ?? null }] as const,
  },
  invoices: {
    all: ["invoices"] as const,
    list: (params: InvoiceListParams) =>
      [...queryKeys.invoices.all, "list", params] as const,
    detail: (id: string) => [...queryKeys.invoices.all, "detail", id] as const,
  },
  vehicleTypes: {
    all: ["vehicle-types"] as const,
    list: (activeOnly?: boolean) =>
      [...queryKeys.vehicleTypes.all, "list", { activeOnly: activeOnly ?? false }] as const,
  },
  vehicles: {
    all: ["vehicles"] as const,
    list: (params: VehicleListParams) =>
      [...queryKeys.vehicles.all, "list", params] as const,
    detail: (id: string) => [...queryKeys.vehicles.all, "detail", id] as const,
  },
  inventoryTypes: {
    all: ["inventory-types"] as const,
    list: (activeOnly?: boolean) =>
      [...queryKeys.inventoryTypes.all, "list", { activeOnly: activeOnly ?? false }] as const,
  },
  inventories: {
    all: ["inventories"] as const,
    list: (params: InventoryItemListParams) =>
      [...queryKeys.inventories.all, "list", params] as const,
    detail: (id: string) => [...queryKeys.inventories.all, "detail", id] as const,
  },
  pettyCash: {
    // `balance` lives under the same root as the lists, so invalidating `all`
    // after a mutation refreshes the totals along with the table.
    all: ["petty-cash"] as const,
    list: (params: PettyCashEntryListParams) =>
      [...queryKeys.pettyCash.all, "list", params] as const,
    detail: (id: string) => [...queryKeys.pettyCash.all, "detail", id] as const,
    balance: (params: PettyCashBalanceParams) =>
      [...queryKeys.pettyCash.all, "balance", params] as const,
  },
} as const;
