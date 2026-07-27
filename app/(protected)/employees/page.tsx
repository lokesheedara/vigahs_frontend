"use client";

import * as React from "react";
import Link from "next/link";
import { PlusIcon, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/shared/page-header";
import { PageStagger } from "@/components/shared/page-stagger";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/shared/data-states";
import { ActiveBadge } from "@/components/shared/status-badge";
import { EmployeeFormDialog } from "@/components/employees/employee-form-dialog";
import { useAuth } from "@/src/hooks/use-auth";
import { useEmployees } from "@/src/hooks/use-employees";
import { useBranches } from "@/src/hooks/use-branches";
import { isRootAdmin } from "@/src/lib/auth/roles";
import { formatDate } from "@/src/lib/format";

const ALL = "__all__";

export default function EmployeesPage() {
  const { user } = useAuth();
  const rootAdmin = isRootAdmin(user);

  // ROOT_ADMIN can filter by branch; ADMIN is always scoped server-side.
  const [branchFilter, setBranchFilter] = React.useState<string>(ALL);
  const branchesQuery = useBranches(rootAdmin);
  const employeesQuery = useEmployees(
    rootAdmin && branchFilter !== ALL ? { branch_id: branchFilter } : {},
  );

  const [createOpen, setCreateOpen] = React.useState(false);

  const branchName = React.useMemo(() => {
    const map = new Map((branchesQuery.data ?? []).map((b) => [b.id, b.name]));
    return (id: string) => map.get(id) ?? "—";
  }, [branchesQuery.data]);

  const employees = employeesQuery.data ?? [];

  const branchFilterOptions = React.useMemo(
    () => [
      { label: "All branches", value: ALL },
      ...(branchesQuery.data ?? []).map((b) => ({ label: b.name, value: b.id })),
    ],
    [branchesQuery.data],
  );

  return (
    <PageStagger className="space-y-6">
      <PageHeader
        title="Employees"
        description={
          rootAdmin
            ? "Everyone across your organization. Filter by branch to narrow the list."
            : "Everyone in your branch. Open a profile to manage leave and attendance."
        }
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <PlusIcon />
            Add employee
          </Button>
        }
      />

      {rootAdmin && (
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Branch</span>
          <div className="w-56">
            <Select
              items={branchFilterOptions}
              value={branchFilter}
              onValueChange={setBranchFilter}
              aria-label="Filter by branch"
            />
          </div>
        </div>
      )}

      <Card>
        <CardContent className="px-0">
          {employeesQuery.isLoading ? (
            <TableSkeleton
              headers={
                rootAdmin
                  ? ["Employee", "Branch", "Status", "Joined"]
                  : ["Employee", "Status", "Joined"]
              }
            />
          ) : employeesQuery.isError ? (
            <ErrorState error={employeesQuery.error} onRetry={() => employeesQuery.refetch()} />
          ) : employees.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No employees found"
              description="Add an employee to start tracking their leave and attendance."
              action={
                <Button size="sm" onClick={() => setCreateOpen(true)}>
                  <PlusIcon />
                  Add employee
                </Button>
              }
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  {rootAdmin && <TableHead>Branch</TableHead>}
                  <TableHead>Status</TableHead>
                  <TableHead>Joined</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {employees.map((employee) => (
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
                    {rootAdmin && (
                      <TableCell className="text-muted-foreground">
                        {branchName(employee.branch_id)}
                      </TableCell>
                    )}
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

      <EmployeeFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        branches={rootAdmin ? branchesQuery.data ?? [] : undefined}
        lockedBranchId={rootAdmin ? undefined : user?.branch_id ?? undefined}
      />
    </PageStagger>
  );
}
