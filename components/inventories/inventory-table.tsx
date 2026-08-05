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
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ActiveBadge } from "@/components/shared/status-badge"
import { formatEmiAmount, formatMakeModel } from "@/src/lib/format"
import { formatQuantity } from "@/src/lib/inventories/format"
import type { InventoryItem } from "@/src/types/inventory"

const COLUMN_COUNT = 8

interface InventoryTableProps {
  items: InventoryItem[]
  isLoading: boolean
  /** Resolves an `inventory_type_id` to its name (the list only carries the id). */
  typeName: (inventoryTypeId: string) => string
  onEdit: (item: InventoryItem) => void
  onDelete: (item: InventoryItem) => void
}

export function InventoryTable({
  items,
  isLoading,
  typeName,
  onEdit,
  onDelete,
}: InventoryTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Item code</TableHead>
          <TableHead>Name</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Make / model</TableHead>
          <TableHead className="text-right">Quantity</TableHead>
          <TableHead className="text-right">EMI / month</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="w-10" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {isLoading ? (
          <InventoryTableSkeleton />
        ) : items.length === 0 ? (
          <TableRow className="hover:bg-transparent">
            <TableCell colSpan={COLUMN_COUNT} className="py-14 text-center">
              <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <Boxes className="size-5" />
              </span>
              <p className="mt-3 text-sm font-medium">No inventory items found</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Try adjusting the filters, or register an item.
              </p>
            </TableCell>
          </TableRow>
        ) : (
          items.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="font-medium">
                <Link
                  href={`/inventories/${item.id}`}
                  className="text-foreground hover:underline"
                >
                  {item.item_code}
                </Link>
              </TableCell>
              <TableCell>{item.name}</TableCell>
              <TableCell className="text-muted-foreground">
                {typeName(item.inventory_type_id)}
              </TableCell>
              <TableCell>{formatMakeModel(item.make, item.model)}</TableCell>
              <TableCell className="text-right tabular-nums">
                {formatQuantity(item.quantity, item.unit)}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatEmiAmount(item.emi_per_month)}
              </TableCell>
              <TableCell>
                <ActiveBadge active={item.is_active} />
              </TableCell>
              <TableCell>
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
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  )
}

function InventoryTableSkeleton() {
  return (
    <>
      {Array.from({ length: 6 }).map((_, index) => (
        <TableRow key={index} className="hover:bg-transparent">
          <TableCell>
            <Skeleton className="h-4 w-24" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-32" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-16" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-28" />
          </TableCell>
          <TableCell>
            <Skeleton className="ml-auto h-4 w-12" />
          </TableCell>
          <TableCell>
            <Skeleton className="ml-auto h-4 w-20" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-5 w-16 rounded-md" />
          </TableCell>
          <TableCell>
            <Skeleton className="size-7 rounded-md" />
          </TableCell>
        </TableRow>
      ))}
    </>
  )
}
