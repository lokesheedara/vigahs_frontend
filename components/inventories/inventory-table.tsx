"use client"

import Link from "next/link"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  InventoryActionsMenu,
  type InventoryRowActions,
} from "@/components/inventories/inventory-actions-menu"
import { StockChip } from "@/components/inventories/stock-chip"
import { formatEmiAmount, formatMakeModel } from "@/src/lib/format"
import { formatQuantity } from "@/src/lib/inventories/format"
import type { InventoryItem } from "@/src/types/inventory"

const COLUMNS = [
  { label: "Item code" },
  { label: "Name" },
  { label: "Type" },
  { label: "Make / model" },
  { label: "Quantity", numeric: true },
  { label: "EMI / month", numeric: true },
  { label: "Status" },
]

/** Column headers, also used for the loading skeleton. */
export const INVENTORY_COLUMNS = COLUMNS.map((column) => column.label)

const NUMBER_CELL = "text-right tabular-nums"

interface InventoryTableProps extends InventoryRowActions {
  items: InventoryItem[]
  /** Resolves an `inventory_type_id` to its name (the list only carries the id). */
  typeName: (inventoryTypeId: string) => string
}

/** Stock as a table — the list half of the grid / list toggle. */
export function InventoryTable({ items, typeName, ...actions }: InventoryTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {COLUMNS.map((column) => (
            <TableHead key={column.label} className={column.numeric ? "text-right" : undefined}>
              {column.label}
            </TableHead>
          ))}
          <TableHead className="w-10">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => (
          <TableRow key={item.id}>
            <TableCell className="font-medium">
              <Link href={`/inventories/${item.id}`} className="text-foreground hover:text-sea">
                {item.item_code}
              </Link>
            </TableCell>
            <TableCell>{item.name}</TableCell>
            <TableCell className="text-muted-foreground capitalize">
              {typeName(item.inventory_type_id)}
            </TableCell>
            <TableCell>{formatMakeModel(item.make, item.model)}</TableCell>
            <TableCell className={NUMBER_CELL}>{formatQuantity(item.quantity, item.unit)}</TableCell>
            <TableCell className={NUMBER_CELL}>{formatEmiAmount(item.emi_per_month)}</TableCell>
            <TableCell>
              <StockChip item={item} />
            </TableCell>
            <TableCell>
              <InventoryActionsMenu item={item} {...actions} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
