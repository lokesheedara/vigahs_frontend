"use client"

import Link from "next/link"
import { Building2, MapPinIcon, MoreHorizontalIcon, PencilIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ActiveBadge } from "@/components/shared/status-badge"
import { ItemTile, TILE_GRID, TileFact } from "@/components/module-kit/item-tile"
import { ViewAsBranchButton } from "@/components/branches/view-as-branch-button"
import { formatDate } from "@/src/lib/format"
import type { Branch } from "@/src/types/domain"

function BranchMenu({ branch, onEdit }: Readonly<{ branch: Branch; onEdit: (branch: Branch) => void }>) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Actions for ${branch.name}`}
          />
        }
      >
        <MoreHorizontalIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={() => onEdit(branch)}>
          <PencilIcon />
          Edit branch
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href={`/branches/${branch.id}`} />}>
          <Building2 />
          View details
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Branches as cards: name, address, status, opening date and "view as". */
export function BranchGrid({
  branches,
  onEdit,
}: Readonly<{ branches: readonly Branch[]; onEdit: (branch: Branch) => void }>) {
  return (
    <ul className={TILE_GRID}>
      {branches.map((branch) => (
        <li key={branch.id} className="flex">
          <ItemTile
            icon={Building2}
            title={branch.name}
            subtitle={
              <span className="inline-flex items-center gap-1">
                <MapPinIcon aria-hidden className="size-3" />
                {branch.address}
              </span>
            }
            status={<ActiveBadge active={branch.is_active} />}
            muted={!branch.is_active}
            href={`/branches/${branch.id}`}
            openLabel={`Open ${branch.name}`}
            actions={<BranchMenu branch={branch} onEdit={onEdit} />}
            facts={<TileFact label="Opened">{formatDate(branch.created_at)}</TileFact>}
          >
            <ViewAsBranchButton branch={branch} size="sm" className="w-fit" />
          </ItemTile>
        </li>
      ))}
    </ul>
  )
}
