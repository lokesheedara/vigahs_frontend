"use client";

import * as React from "react";
import { PlusIcon, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { EmptyState, ErrorState, TableSkeleton } from "@/components/shared/data-states";
import { ActiveBadge } from "@/components/shared/status-badge";
import { AdminFormDialog } from "@/components/admins/admin-form-dialog";
import { ResetPasswordDialog } from "@/components/admins/reset-password-dialog";
import { AdminRowActions } from "@/components/admins/admin-row-actions";
import { useAdmins } from "@/src/hooks/use-admins";
import { useBranches } from "@/src/hooks/use-branches";
import { formatRelative, initials } from "@/src/lib/format";
import type { Admin } from "@/src/types/domain";

export default function AdminsPage() {
  const adminsQuery = useAdmins();
  const branchesQuery = useBranches();
  const admins = adminsQuery.data ?? [];

  const branchName = React.useMemo(() => {
    const map = new Map((branchesQuery.data ?? []).map((b) => [b.id, b.name]));
    return (id: string | null) => (id ? map.get(id) ?? "—" : "—");
  }, [branchesQuery.data]);

  const [createOpen, setCreateOpen] = React.useState(false);
  const [resetting, setResetting] = React.useState<Admin | null>(null);

  return (
    <PageStagger className="space-y-6">
      <PageHeader
        title="Branch admins"
        description="Administrators who manage employees and leave within a single branch."
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <PlusIcon />
            New admin
          </Button>
        }
      />

      <Card>
        <CardContent className="px-0">
          {adminsQuery.isLoading ? (
            <TableSkeleton headers={["Admin", "Branch", "Status", "Last sign-in", ""]} />
          ) : adminsQuery.isError ? (
            <ErrorState error={adminsQuery.error} onRetry={() => adminsQuery.refetch()} />
          ) : admins.length === 0 ? (
            <EmptyState
              icon={ShieldCheck}
              title="No admins yet"
              description="Create branch admins to delegate day-to-day management."
              action={
                <Button size="sm" onClick={() => setCreateOpen(true)}>
                  <PlusIcon />
                  New admin
                </Button>
              }
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Admin</TableHead>
                  <TableHead>Branch</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last sign-in</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {admins.map((admin) => (
                  <TableRow key={admin.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="size-8">
                          <AvatarFallback className="bg-primary/10 text-primary">
                            {initials(admin.full_name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{admin.full_name}</p>
                          <p className="truncate text-xs text-muted-foreground">{admin.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {branchName(admin.branch_id)}
                    </TableCell>
                    <TableCell>
                      <ActiveBadge active={admin.is_active} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {admin.last_login_at ? formatRelative(admin.last_login_at) : "Never"}
                    </TableCell>
                    <TableCell>
                      <AdminRowActions admin={admin} onResetPassword={setResetting} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <AdminFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        branches={branchesQuery.data ?? []}
      />
      <ResetPasswordDialog
        open={resetting !== null}
        onOpenChange={(open) => !open && setResetting(null)}
        admin={resetting}
      />
    </PageStagger>
  );
}
