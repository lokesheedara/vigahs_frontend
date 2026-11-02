"use client"

import Link from "next/link"
import { CircleCheck, CircleSlash, ShieldCheck, Users } from "lucide-react"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { formatRelative, initials } from "@/src/lib/format"
import type { Admin, Employee } from "@/src/types/domain"
import { formatDay } from "./compliance"
import { OverviewPanel, PanelEmpty, PanelError, PanelSkeleton, RowLink, StatusText, type QueryState } from "./panel"

function ActiveText({ active }: { active: boolean }) {
  return active ? (
    <StatusText icon={CircleCheck} label="Active" className="text-ok" />
  ) : (
    <StatusText icon={CircleSlash} label="Inactive" className="text-muted-foreground" />
  )
}

/** The branch team, newest joiners first. */
export function TeamPanel({
  query,
  title = "Your team",
  className,
}: {
  query: QueryState<Employee[]>
  title?: string
  className?: string
}) {
  const employees = query.data ?? []
  const active = employees.filter((e) => e.is_active).length
  const recent = [...employees].sort((a, b) => b.joining_date.localeCompare(a.joining_date)).slice(0, 6)

  return (
    <OverviewPanel
      title={title}
      icon={Users}
      description={employees.length > 0 ? `${active} of ${employees.length} active, newest joiners first` : "Staff at this branch"}
      href="/employees"
      hrefLabel="Employees"
      className={className}
    >
      {query.isLoading ? (
        <PanelSkeleton rows={5} label="Loading employees" />
      ) : query.isError ? (
        <PanelError error={query.error} onRetry={() => query.refetch()} />
      ) : employees.length === 0 ? (
        <PanelEmpty
          icon={Users}
          title="No employees yet"
          description="Add your first employee to start tracking leave and attendance."
          action={
            <Link href="/employees" className="text-sm font-medium text-sea underline-offset-4 hover:underline">
              Go to employees
            </Link>
          }
        />
      ) : (
        <ul className="space-y-0.5" aria-label="Team members">
          {recent.map((employee) => (
            <li key={employee.id}>
              <RowLink href={`/employees/${employee.id}`}>
                <Avatar className="size-8">
                  <AvatarFallback className="bg-sea/10 text-xs text-sea">{initials(employee.full_name)}</AvatarFallback>
                </Avatar>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-foreground">{employee.full_name}</span>
                  <span className="block truncate text-xs text-muted-foreground">Joined {formatDay(employee.joining_date)}</span>
                </span>
                <ActiveText active={employee.is_active} />
              </RowLink>
            </li>
          ))}
        </ul>
      )}
    </OverviewPanel>
  )
}

/** Branch admins, most recently signed in first. */
export function AdminsPanel({
  query,
  branchName,
  className,
}: {
  query: QueryState<Admin[]>
  branchName: (id: string) => string | undefined
  className?: string
}) {
  const admins = query.data ?? []
  const sorted = [...admins]
    .sort((a, b) => (b.last_login_at ?? "").localeCompare(a.last_login_at ?? ""))
    .slice(0, 6)

  return (
    <OverviewPanel
      title="Branch admins"
      icon={ShieldCheck}
      description="Most recently signed in first"
      href="/admins"
      hrefLabel="Admins"
      className={className}
    >
      {query.isLoading ? (
        <PanelSkeleton rows={5} label="Loading admins" />
      ) : query.isError ? (
        <PanelError error={query.error} onRetry={() => query.refetch()} />
      ) : admins.length === 0 ? (
        <PanelEmpty icon={ShieldCheck} title="No admins yet" description="Invite branch admins to delegate day-to-day management." />
      ) : (
        <ul className="space-y-0.5" aria-label="Branch admins">
          {sorted.map((admin) => (
            <li key={admin.id} className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-2.5">
              <Avatar className="size-8">
                <AvatarFallback className="bg-bronze/10 text-xs text-bronze">{initials(admin.full_name)}</AvatarFallback>
              </Avatar>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-foreground">{admin.full_name}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {(admin.branch_id && branchName(admin.branch_id)) || admin.email}
                </span>
              </span>
              <span className={cn("shrink-0 text-right text-xs", admin.last_login_at ? "text-muted-foreground" : "text-muted-foreground/60")}>
                {admin.last_login_at ? formatRelative(admin.last_login_at) : "Never signed in"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </OverviewPanel>
  )
}
