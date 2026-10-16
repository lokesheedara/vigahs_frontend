"use client"

import { useAuth } from "@/src/hooks/use-auth"
import { useAdmins } from "@/src/hooks/use-admins"
import { useBranches } from "@/src/hooks/use-branches"
import { useEmployees } from "@/src/hooks/use-employees"
import { useInventoryItems } from "@/src/hooks/use-inventories"
import { useInvoices } from "@/src/hooks/use-invoices"
import { usePettyCashBalance } from "@/src/hooks/use-petty-cash"
import { useVehicles } from "@/src/hooks/use-vehicles"
import { isRootAdmin } from "@/src/lib/auth/roles"
import { sumDecimalStrings } from "@/src/lib/petty-cash/format"
import type { ModuleCountKey } from "./nav-config"

/** `number` once loaded, `null` while loading, `undefined` if the fetch failed. */
export type Count = number | null | undefined

interface QueryLike<T> {
  data?: T
  isLoading: boolean
  isError: boolean
}

function settle<T>(query: QueryLike<T>, pick: (data: T) => number): Count {
  if (query.isError) return undefined
  if (query.isLoading || query.data === undefined) return null
  return pick(query.data)
}

/** Paginated lists only need their `total`, so ask for a single row. */
const TOTAL_ONLY = { page: 1, page_size: 1 } as const

/**
 * Figures for the dashboard: a record count per launcher tile, plus the
 * headline numbers in the chart panel. Branch and admin lists are
 * ROOT_ADMIN-only, so those queries stay disabled for a branch admin (the API
 * scopes everything else to their branch).
 */
export function useModuleCounts() {
  const { user } = useAuth()
  const root = isRootAdmin(user)

  const branches = useBranches(root)
  const admins = useAdmins(root)
  const employees = useEmployees()
  const vehicles = useVehicles(TOTAL_ONLY)
  const inventory = useInventoryItems(TOTAL_ONLY)
  const invoices = useInvoices(TOTAL_ONLY)
  const cash = usePettyCashBalance()

  const counts: Record<ModuleCountKey, Count> = {
    branches: settle(branches, (d) => d.length),
    admins: settle(admins, (d) => d.length),
    employees: settle(employees, (d) => d.length),
    vehicles: settle(vehicles, (d) => d.total),
    inventory: settle(inventory, (d) => d.total),
    invoices: settle(invoices, (d) => d.total),
  }

  return {
    counts,
    activeEmployees: settle(employees, (d) => d.filter((e) => e.is_active).length),
    activeBranches: settle(branches, (d) => d.filter((b) => b.is_active).length),
    cash: {
      isLoading: cash.isLoading,
      isError: cash.isError,
      /** Exact decimal string, summed in paise. */
      onHand: cash.data ? sumDecimalStrings(cash.data.map((row) => row.balance)) : undefined,
      branches: cash.data?.length ?? 0,
    },
  }
}
