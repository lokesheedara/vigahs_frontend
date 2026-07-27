"use client"

import Link from "next/link"
import { ArrowRightIcon, Building2, UserCheck, Users } from "lucide-react"

import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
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
import { useBranch } from "@/src/hooks/use-branches"
import { useEmployees } from "@/src/hooks/use-employees"
import { formatDate } from "@/src/lib/format"
import type { User } from "@/src/types/auth"

export function AdminDashboard({ user }: { user: User }) {
  const branchId = user.branch_id ?? undefined
  const branchQuery = useBranch(branchId)
  const employeesQuery = useEmployees()

  const employees = employeesQuery.data ?? []
  const activeEmployees = employees.filter((e) => e.is_active).length
  const branchName = branchQuery.data?.name

  return (
    <PageStagger className="space-y-6">
      <PageHeader
        title={`Welcome back, ${user.full_name.split(" ")[0]}`}
        description={
          branchName ? (
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="size-4" />
              Managing <span className="font-medium text-foreground">{branchName}</span>
            </span>
          ) : (
            "Your branch overview."
          )
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Employees"
          value={employeesQuery.isError ? "—" : employees.length}
          hint="In your branch"
          icon={Users}
          accent="sky"
          loading={employeesQuery.isLoading}
        />
        <StatCard
          label="Active"
          value={employeesQuery.isError ? "—" : activeEmployees}
          hint="Currently employed"
          icon={UserCheck}
          accent="emerald"
          loading={employeesQuery.isLoading}
        />
        <StatCard
          label="Branch status"
          value={branchQuery.data ? (branchQuery.data.is_active ? "Active" : "Inactive") : "—"}
          hint={branchName}
          icon={Building2}
          accent="violet"
          loading={branchQuery.isLoading}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your team</CardTitle>
          <CardAction>
            <Button variant="ghost" size="sm" render={<Link href="/employees" />}>
              Manage employees
              <ArrowRightIcon />
            </Button>
          </CardAction>
        </CardHeader>
        <Separator />
        <CardContent className="px-0">
          {employeesQuery.isLoading ? (
            <LoadingState />
          ) : employeesQuery.isError ? (
            <ErrorState error={employeesQuery.error} onRetry={() => employeesQuery.refetch()} />
          ) : employees.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No employees yet"
              description="Add your first employee to start tracking leave and attendance."
              action={
                <Button size="sm" render={<Link href="/employees" />}>
                  Go to employees
                </Button>
              }
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Joined</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {employees.slice(0, 8).map((employee) => (
                  <TableRow key={employee.id}>
                    <TableCell>
                      <Link
                        href={`/employees/${employee.id}`}
                        className="font-medium text-foreground hover:underline"
                      >
                        {employee.full_name}
                      </Link>
                      <p className="truncate text-xs text-muted-foreground">{employee.email}</p>
                    </TableCell>
                    <TableCell>
                      <ActiveBadge active={employee.is_active} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(employee.joining_date)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </PageStagger>
  )
}
