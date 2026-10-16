"use client"

import Link from "next/link"
import { Users } from "lucide-react"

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
import { PageStagger } from "@/components/shared/page-stagger"
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/data-states"
import { ActiveBadge } from "@/components/shared/status-badge"
import { useEmployees } from "@/src/hooks/use-employees"
import { formatDate } from "@/src/lib/format"

/** Branch overview under the launcher: the admin's team. */
export function AdminDashboard() {
  const employeesQuery = useEmployees()
  const employees = employeesQuery.data ?? []

  return (
    <PageStagger className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Your team</CardTitle>
          <CardAction>
            <Button variant="outline" size="sm" render={<Link href="/employees" />}>
              Manage employees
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
