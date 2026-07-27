"use client"

import Link from "next/link"
import { ActivityIcon, ArrowRightIcon, Building2, ShieldCheck, Users } from "lucide-react"

import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Meter } from "@/components/shared/meter"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { PageHeader } from "@/components/shared/page-header"
import { PageStagger } from "@/components/shared/page-stagger"
import { StatCard } from "@/components/shared/stat-card"
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/data-states"
import { ActiveBadge } from "@/components/shared/status-badge"
import { useBranches } from "@/src/hooks/use-branches"
import { useAdmins } from "@/src/hooks/use-admins"
import { useEmployees } from "@/src/hooks/use-employees"
import { formatDate, formatRelative, initials } from "@/src/lib/format"
import type { User } from "@/src/types/auth"

function statValue(count: number | undefined, isError: boolean) {
  if (isError) return "—"
  return count ?? 0
}

export function RootAdminDashboard({ user }: { user: User }) {
  const branchesQuery = useBranches()
  const adminsQuery = useAdmins()
  const employeesQuery = useEmployees()

  const branches = branchesQuery.data ?? []
  const admins = adminsQuery.data ?? []
  const employees = employeesQuery.data ?? []
  const activeBranches = branches.filter((b) => b.is_active).length
  const activeAdmins = admins.filter((a) => a.is_active).length
  const activeEmployees = employees.filter((e) => e.is_active).length
  const ratio = (part: number, total: number) =>
    total > 0 ? (part / total) * 100 : 0

  return (
    <PageStagger className="space-y-6">
      <PageHeader
        title={`Welcome back, ${user.full_name.split(" ")[0]}`}
        description="Organization-wide overview across every branch, admin and employee."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Branches"
          value={statValue(branches.length, branchesQuery.isError)}
          hint={`${activeBranches} active`}
          icon={Building2}
          accent="sky"
          loading={branchesQuery.isLoading}
        />
        <StatCard
          label="Branch admins"
          value={statValue(admins.length, adminsQuery.isError)}
          hint={`${admins.filter((a) => a.is_active).length} active`}
          icon={ShieldCheck}
          accent="violet"
          loading={adminsQuery.isLoading}
        />
        <StatCard
          label="Employees"
          value={statValue(employeesQuery.data?.length, employeesQuery.isError)}
          hint="Across all branches"
          icon={Users}
          accent="emerald"
          loading={employeesQuery.isLoading}
        />
      </div>

      {/* Fleet at a glance — live active-ratio meters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ActivityIcon className="size-4 text-primary" />
            Fleet at a glance
          </CardTitle>
          <CardAction>
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              Live
            </span>
          </CardAction>
        </CardHeader>
        <Separator />
        <CardContent className="grid gap-5 pt-4 sm:grid-cols-3">
          <Meter
            label="Active branches"
            tone="primary"
            value={ratio(activeBranches, branches.length)}
            valueLabel={
              branchesQuery.isError ? "—" : `${activeBranches}/${branches.length}`
            }
          />
          <Meter
            label="Active admins"
            tone="violet"
            value={ratio(activeAdmins, admins.length)}
            valueLabel={
              adminsQuery.isError ? "—" : `${activeAdmins}/${admins.length}`
            }
          />
          <Meter
            label="Active employees"
            tone="emerald"
            value={ratio(activeEmployees, employees.length)}
            valueLabel={
              employeesQuery.isError ? "—" : `${activeEmployees}/${employees.length}`
            }
          />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Branches */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Branches</CardTitle>
            <CardAction>
              <Button variant="ghost" size="sm" render={<Link href="/branches" />}>
                Manage
                <ArrowRightIcon />
              </Button>
            </CardAction>
          </CardHeader>
          <Separator />
          <CardContent className="px-0">
            {branchesQuery.isLoading ? (
              <LoadingState />
            ) : branchesQuery.isError ? (
              <ErrorState error={branchesQuery.error} onRetry={() => branchesQuery.refetch()} />
            ) : branches.length === 0 ? (
              <EmptyState
                icon={Building2}
                title="No branches yet"
                description="Create your first branch to start onboarding admins and employees."
                action={
                  <Button size="sm" render={<Link href="/branches" />}>
                    Go to branches
                  </Button>
                }
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Branch</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {branches.slice(0, 6).map((branch) => (
                    <TableRow key={branch.id}>
                      <TableCell>
                        <Link
                          href={`/branches/${branch.id}`}
                          className="font-medium text-foreground hover:underline"
                        >
                          {branch.name}
                        </Link>
                        <p className="max-w-xs truncate text-xs text-muted-foreground">
                          {branch.address}
                        </p>
                      </TableCell>
                      <TableCell>
                        <ActiveBadge active={branch.is_active} />
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatDate(branch.created_at)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Recent admins */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent admins</CardTitle>
            <CardAction>
              <Button variant="ghost" size="sm" render={<Link href="/admins" />}>
                View all
                <ArrowRightIcon />
              </Button>
            </CardAction>
          </CardHeader>
          <Separator />
          <CardContent className="px-0">
            {adminsQuery.isLoading ? (
              <LoadingState />
            ) : adminsQuery.isError ? (
              <ErrorState error={adminsQuery.error} onRetry={() => adminsQuery.refetch()} />
            ) : admins.length === 0 ? (
              <EmptyState
                icon={ShieldCheck}
                title="No admins yet"
                description="Invite branch admins to delegate day-to-day management."
              />
            ) : (
              <ul className="divide-y divide-border">
                {admins.slice(0, 6).map((admin) => (
                  <li key={admin.id} className="flex items-center gap-3 px-4 py-3">
                    <Avatar className="size-9">
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {initials(admin.full_name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{admin.full_name}</p>
                      <p className="truncate text-xs text-muted-foreground">{admin.email}</p>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {admin.last_login_at
                        ? formatRelative(admin.last_login_at)
                        : "Never signed in"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </PageStagger>
  )
}
