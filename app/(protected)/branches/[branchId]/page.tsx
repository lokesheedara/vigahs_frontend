"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeftIcon,
  Building2,
  MapPinIcon,
  PencilIcon,
  PlusIcon,
  ShieldCheck,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import { StatCard } from "@/components/shared/stat-card";
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/data-states";
import { ActiveBadge } from "@/components/shared/status-badge";
import { BranchFormDialog } from "@/components/branches/branch-form-dialog";
import { AdminFormDialog } from "@/components/admins/admin-form-dialog";
import { EmployeeFormDialog } from "@/components/employees/employee-form-dialog";
import { useBranch, useBranches } from "@/src/hooks/use-branches";
import { useAdmins } from "@/src/hooks/use-admins";
import { useEmployees } from "@/src/hooks/use-employees";
import { formatDate, initials } from "@/src/lib/format";

export default function BranchDetailPage() {
  const params = useParams<{ branchId: string }>();
  const branchId = params.branchId;

  const branchQuery = useBranch(branchId);
  const branchesQuery = useBranches();
  const adminsQuery = useAdmins();
  const employeesQuery = useEmployees({ branch_id: branchId });

  const [editOpen, setEditOpen] = React.useState(false);
  const [addAdminOpen, setAddAdminOpen] = React.useState(false);
  const [addEmployeeOpen, setAddEmployeeOpen] = React.useState(false);

  const branch = branchQuery.data;
  const branchAdmins = (adminsQuery.data ?? []).filter((a) => a.branch_id === branchId);
  const employees = employeesQuery.data ?? [];

  const backLink = (
    <Link
      href="/branches"
      className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
    >
      <ArrowLeftIcon className="size-3.5" />
      Branches
    </Link>
  );

  if (branchQuery.isLoading) {
    return (
      <div className="space-y-6">
        {backLink}
        <LoadingState label="Loading branch…" />
      </div>
    );
  }

  if (branchQuery.isError || !branch) {
    return (
      <div className="space-y-6">
        {backLink}
        <ErrorState error={branchQuery.error} onRetry={() => branchQuery.refetch()} />
      </div>
    );
  }

  return (
    <PageStagger className="space-y-6">
      <PageHeader
        eyebrow={backLink}
        title={branch.name}
        description={
          <span className="inline-flex items-center gap-1.5">
            <MapPinIcon className="size-4" />
            {branch.address}
          </span>
        }
        actions={
          <Button variant="outline" onClick={() => setEditOpen(true)}>
            <PencilIcon />
            Edit
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Status"
          value={branch.is_active ? "Active" : "Inactive"}
          icon={Building2}
          accent="sky"
        />
        <StatCard
          label="Admins"
          value={adminsQuery.isError ? "—" : branchAdmins.length}
          icon={ShieldCheck}
          accent="violet"
          loading={adminsQuery.isLoading}
        />
        <StatCard
          label="Employees"
          value={employeesQuery.isError ? "—" : employees.length}
          icon={Users}
          accent="emerald"
          loading={employeesQuery.isLoading}
        />
      </div>

      {/* Admins */}
      <Card>
        <CardHeader>
          <CardTitle>Branch admins</CardTitle>
          <CardAction>
            <Button size="sm" variant="outline" onClick={() => setAddAdminOpen(true)}>
              <PlusIcon />
              Add admin
            </Button>
          </CardAction>
        </CardHeader>
        <Separator />
        <CardContent className="px-0">
          {adminsQuery.isLoading ? (
            <LoadingState />
          ) : adminsQuery.isError ? (
            <ErrorState error={adminsQuery.error} onRetry={() => adminsQuery.refetch()} />
          ) : branchAdmins.length === 0 ? (
            <EmptyState
              icon={ShieldCheck}
              title="No admins for this branch"
              description="Assign an admin to let them manage this branch's employees."
              action={
                <Button size="sm" onClick={() => setAddAdminOpen(true)}>
                  <PlusIcon />
                  Add admin
                </Button>
              }
            />
          ) : (
            <ul className="divide-y divide-border">
              {branchAdmins.map((admin) => (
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
                  <ActiveBadge active={admin.is_active} />
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Employees */}
      <Card>
        <CardHeader>
          <CardTitle>Employees</CardTitle>
          <CardAction>
            <Button size="sm" variant="outline" onClick={() => setAddEmployeeOpen(true)}>
              <PlusIcon />
              Add employee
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
              description="Add employees to this branch to track their leave and attendance."
              action={
                <Button size="sm" onClick={() => setAddEmployeeOpen(true)}>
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

      <BranchFormDialog open={editOpen} onOpenChange={setEditOpen} branch={branch} />
      <AdminFormDialog
        open={addAdminOpen}
        onOpenChange={setAddAdminOpen}
        branches={branchesQuery.data ?? []}
        defaultBranchId={branchId}
      />
      <EmployeeFormDialog
        open={addEmployeeOpen}
        onOpenChange={setAddEmployeeOpen}
        lockedBranchId={branchId}
      />
    </PageStagger>
  );
}
