"use client"

import { useBranchControls } from "@/src/hooks/use-branch-controls"
import { useInventoryItems } from "@/src/hooks/use-inventories"
import { useVehicles } from "@/src/hooks/use-vehicles"
import { fleetSignal, stockSignal } from "./attention-signals"
import { summariseFleet, summariseStock } from "./overview/compliance"
import { useSingaporeToday } from "./overview/use-singapore-today"

/** The API's largest page: enough to scan a branch's active fleet and stock. */
export const SCAN_PAGE_SIZE = 100
const SCAN = { page: 1, page_size: SCAN_PAGE_SIZE, active_only: true } as const

/**
 * Active fleet and stock in the current branch scope, run through the
 * compliance rules. The dashboard and the sidebar's attention badges share
 * these queries (same keys), so the scan is fetched once.
 */
export function useWatchScans() {
  const { queryBranchId: branch_id } = useBranchControls()
  const today = useSingaporeToday()
  const vehicles = useVehicles({ ...SCAN, branch_id })
  const inventory = useInventoryItems({ ...SCAN, branch_id })

  const fleet = today && vehicles.data ? summariseFleet(vehicles.data.items, today.iso) : undefined
  const stock = today && inventory.data ? summariseStock(inventory.data.items, today.iso) : undefined

  return {
    today,
    vehicles,
    inventory,
    fleet,
    stock,
    signals: { fleet: fleetSignal(fleet), stock: stockSignal(stock) },
  }
}
