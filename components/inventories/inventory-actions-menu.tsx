"use client"

import Link from "next/link"
import { Boxes, MoreHorizontalIcon, PencilIcon, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { InventoryItem } from "@/src/types/inventory"

export interface InventoryRowActions {
  onEdit: (item: InventoryItem) => void
  onDelete: (item: InventoryItem) => void
}

/** "…" menu for one stock line: view, edit, delete. Shared by the grid and table. */
export function InventoryActionsMenu({
  item,
  onEdit,
  onDelete,
}: InventoryRowActions & { item: InventoryItem }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Actions for ${item.item_code}`}
          />
        }
      >
        <MoreHorizontalIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem render={<Link href={`/inventories/${item.id}`} />}>
          <Boxes />
          View details
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onEdit(item)}>
          <PencilIcon />
          Edit item
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onClick={() => onDelete(item)}>
          <Trash2 />
          Delete item
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
