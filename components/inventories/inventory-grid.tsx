"use client"

import { Boxes } from "lucide-react"

import { InspectionProgress } from "@/components/module-kit/inspection-progress"
import { ItemTile, TILE_GRID, TileFact } from "@/components/module-kit/item-tile"
import {
  InventoryActionsMenu,
  type InventoryRowActions,
} from "@/components/inventories/inventory-actions-menu"
import { StockChip } from "@/components/inventories/stock-chip"
import { formatEmiAmount } from "@/src/lib/format"
import { formatQuantity } from "@/src/lib/inventories/format"
import type { InventoryItem } from "@/src/types/inventory"

interface InventoryGridProps extends InventoryRowActions {
  items: InventoryItem[]
  typeName: (inventoryTypeId: string) => string
}

/**
 * Stock as cards: name, code and type, stock status, the inspection cycle for
 * items that are inspected, and quantity / EMI facts.
 */
export function InventoryGrid({ items, typeName, ...actions }: InventoryGridProps) {
  return (
    <ul className={TILE_GRID}>
      {items.map((item) => (
        <li key={item.id} className="flex">
          <ItemTile
            icon={Boxes}
            title={item.name}
            subtitle={
              <>
                <span>{item.item_code}</span>
                {" · "}
                <span className="capitalize">{typeName(item.inventory_type_id)}</span>
              </>
            }
            status={<StockChip item={item} />}
            muted={!item.is_active}
            href={`/inventories/${item.id}`}
            openLabel={`Open ${item.item_code}`}
            actions={<InventoryActionsMenu item={item} {...actions} />}
            facts={
              <>
                <TileFact label="Quantity">{formatQuantity(item.quantity, item.unit)}</TileFact>
                <TileFact label="EMI / month">{formatEmiAmount(item.emi_per_month)}</TileFact>
              </>
            }
          >
            {item.last_inspection_date && (
              <InspectionProgress lastInspection={item.last_inspection_date} />
            )}
          </ItemTile>
        </li>
      ))}
    </ul>
  )
}
