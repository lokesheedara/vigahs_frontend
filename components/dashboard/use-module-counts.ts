"use client"

import { useAdmins } from "@/src/hooks/use-admins"
import { useBranchControls } from "@/src/hooks/use-branch-controls"
import { useBranches } from "@/src/hooks/use-branches"
import { useEmployees } from "@/src/hooks/use-employees"
import { useInventoryItems } from "@/src/hooks/use-inventories"
import { useInvoices } from "@/src/hooks/use-invoices"
import { usePettyCashBalance } from "@/src/hooks/use-petty-cash"
import { useVehicles } from "@/src/hooks/use-vehicles"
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
 * Figures for the sidebar and dashboard, following the console's branch scope:
 * a root admin viewing as a branch gets that branch's numbers, the company
 * view gets everyone's, and the API scopes a branch admin to their own.
 * Branch and admin lists are company-level and ROOT_ADMIN-only.
 */
export function useModuleCounts() {
  const { scope, queryBranchId: branch_id } = useBranchControls()

  const branches = useBranches(scope.isRoot)
  const admins = useAdmins(scope.isRoot)
  const employees = useEmployees({ branch_id })
  const vehicles = useVehicles({ ...TOTAL_ONLY, branch_id })
  const inventory = useInventoryItems({ ...TOTAL_ONLY, branch_id })
  const invoices = useInvoices({ ...TOTAL_ONLY, branch_id })
  const cash = usePettyCashBalance({ branch_id })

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
