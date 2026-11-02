"use client"

import Link from "next/link"
import { PlusIcon, ShieldCheck, Users } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { EmptyState } from "@/components/shared/data-states"
import { GlassPanel } from "@/components/shared/glass-panel"
import { ActiveBadge } from "@/components/shared/status-badge"
import { tileClassName } from "@/components/shared/tile"
import { QueryBody } from "@/components/module-kit/query-body"
import { formatDate, initials } from "@/src/lib/format"
import type { Admin, Employee } from "@/src/types/domain"

interface QueryState {
  isLoading: boolean
  isError: boolean
  error: unknown
  refetch: () => unknown
}

interface PanelProps<T> {
  query: QueryState
  rows: readonly T[]
  onAdd: () => void
}

function AddButton({ label, onAdd }: Readonly<{ label: string; onAdd: () => void }>) {
  return (
    <Button size="sm" variant="outline" onClick={onAdd}>
      <PlusIcon />
      {label}
    </Button>
  )
}

/** The branch's admins as soft grey tiles. */
export function BranchAdminsPanel({ query, rows, onAdd }: Readonly<PanelProps<Admin>>) {
  return (
    <GlassPanel title="Branch admins" meta={<AddButton label="Add admin" onAdd={onAdd} />}>
      <QueryBody
        query={query}
        isEmpty={rows.length === 0}
        empty={
          <EmptyState
            icon={ShieldCheck}
            title="No admins for this branch"
            description="Assign an admin to let them manage this branch's employees."
          />
        }
      >
        <ul className="flex flex-col gap-2">
          {rows.map((admin) => (
            <li key={admin.id} className={tileClassName({ className: "flex items-center gap-3 py-3" })}>
              <Avatar className="size-9">
                <AvatarFallback className="bg-card text-sea">{initials(admin.full_name)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{admin.full_name}</p>
                <p className="truncate text-xs text-muted-foreground">{admin.email}</p>
              </div>
              <ActiveBadge active={admin.is_active} />
            </li>
          ))}
        </ul>
      </QueryBody>
    </GlassPanel>
  )
}

/** The branch's employees: name, email, status and joining date. */
export function BranchEmployeesPanel({ query, rows, onAdd }: Readonly<PanelProps<Employee>>) {
  return (
    <GlassPanel flush title="Employees" meta={<AddButton label="Add employee" onAdd={onAdd} />}>
      <QueryBody
        query={query}
        isEmpty={rows.length === 0}
        empty={
          <EmptyState
            icon={Users}
            title="No employees yet"
            description="Add employees to this branch to track their leave and attendance."
            className="m-4"
          />
        }
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Employee</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Joined</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((employee) => (
              <TableRow key={employee.id}>
                <TableCell>
                  <Link href={`/employees/${employee.id}`} className="font-medium text-foreground hover:text-sea">
                    {employee.full_name}
                  </Link>
                  <p className="truncate text-xs text-muted-foreground">{employee.email}</p>
                </TableCell>
                <TableCell>
                  <ActiveBadge active={employee.is_active} />
                </TableCell>
                <TableCell className="text-muted-foreground">{formatDate(employee.joining_date)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </QueryBody>
    </GlassPanel>
  )
}
