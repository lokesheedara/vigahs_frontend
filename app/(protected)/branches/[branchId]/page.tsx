"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import {
  Building2,
  CircleCheckIcon,
  MapPinIcon,
  PencilIcon,
  ShieldCheck,
  UserCheckIcon,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import { PageStagger } from "@/components/shared/page-stagger";
import { BackLink, DetailFallback } from "@/components/module-kit/detail-fallback";
import { KpiRow } from "@/components/module-kit/kpi-row";
import { kpiValue } from "@/components/module-kit/kpi-value";
import { BranchFormDialog } from "@/components/branches/branch-form-dialog";
import { BranchAdminsPanel, BranchEmployeesPanel } from "@/components/branches/branch-people-panels";
import { ViewAsBranchButton } from "@/components/branches/view-as-branch-button";
import { AdminFormDialog } from "@/components/admins/admin-form-dialog";
import { EmployeeFormDialog } from "@/components/employees/employee-form-dialog";
import { useBranch, useBranches } from "@/src/hooks/use-branches";
import { useAdmins } from "@/src/hooks/use-admins";
import { useEmployees } from "@/src/hooks/use-employees";
import { formatDate } from "@/src/lib/format";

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

  if (branchQuery.isLoading || branchQuery.isError) {
    return (
      <DetailFallback
        listHref="/branches"
        listLabel="Branches"
        isLoading={branchQuery.isLoading}
        error={branchQuery.error}
        onRetry={() => branchQuery.refetch()}
        loadingLabel="Loading branch…"
        icon={Building2}
        notFound={{
          title: "Branch not found",
          description: "This branch no longer exists, or the link is no longer valid.",
        }}
        forbidden={{
          title: "No access to this branch",
          description: "Only a root administrator can view other branches.",
        }}
      />
    );
  }

  if (!branch) return null;

  return (
    <PageStagger className="space-y-6">
      <PageHeader
        eyebrow={<BackLink href="/branches">Branches</BackLink>}
        title={branch.name}
        description={
          <span className="inline-flex items-center gap-1.5">
            <MapPinIcon className="size-4" />
            {branch.address}
          </span>
        }
        actions={
          <>
            <ViewAsBranchButton branch={branch} />
            <Button variant="outline" onClick={() => setEditOpen(true)}>
              <PencilIcon />
              Edit
            </Button>
          </>
        }
      />

      <KpiRow
        label="Branch figures"
        items={[
          {
            label: "Status",
            icon: CircleCheckIcon,
            value: branch.is_active ? "Active" : "Inactive",
            tone: branch.is_active ? "ok" : undefined,
            caption: `Opened ${formatDate(branch.created_at)}`,
            size: "md",
          },
          { label: "Admins", icon: ShieldCheck, value: kpiValue(adminsQuery, () => branchAdmins.length) },
          { label: "Employees", icon: Users, value: kpiValue(employeesQuery, (rows) => rows.length) },
          {
            label: "Active employees",
            icon: UserCheckIcon,
            value: kpiValue(employeesQuery, (rows) => rows.filter((row) => row.is_active).length),
          },
        ]}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <BranchAdminsPanel
          query={adminsQuery}
          rows={branchAdmins}
          onAdd={() => setAddAdminOpen(true)}
        />
        <BranchEmployeesPanel
          query={employeesQuery}
          rows={employees}
          onAdd={() => setAddEmployeeOpen(true)}
        />
      </div>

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
