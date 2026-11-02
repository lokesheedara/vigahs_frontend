import { LOW_STOCK_THRESHOLD } from "@/components/dashboard/overview/compliance"
import { StatusChip } from "@/components/ui/badge"
import { ActiveBadge } from "@/components/shared/status-badge"
import type { InventoryItem } from "@/src/types/inventory"

/**
 * One chip per stock line: Inactive wins, then Out of stock / Low stock, and
 * plain Active otherwise.
 */
export function StockChip({ item }: Readonly<{ item: InventoryItem }>) {
  if (!item.is_active) return <ActiveBadge active={false} />
  if (item.quantity === 0) return <StatusChip tone="alarm">Out of stock</StatusChip>
  if (item.quantity <= LOW_STOCK_THRESHOLD) return <StatusChip tone="caution">Low stock</StatusChip>
  return <ActiveBadge active />
}
