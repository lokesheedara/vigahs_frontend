"use client";

import * as React from "react";
import Link from "next/link";
import { Building2, MoreHorizontalIcon, PencilIcon, PlusIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PageHeader } from "@/components/shared/page-header";
import { PageStagger } from "@/components/shared/page-stagger";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/shared/data-states";
import { ActiveBadge } from "@/components/shared/status-badge";
import { BranchFormDialog } from "@/components/branches/branch-form-dialog";
import { useBranches } from "@/src/hooks/use-branches";
import { formatDate } from "@/src/lib/format";
import type { Branch } from "@/src/types/domain";

export default function BranchesPage() {
  const branchesQuery = useBranches();
  const branches = branchesQuery.data ?? [];

  const [createOpen, setCreateOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Branch | null>(null);

  return (
    <PageStagger className="space-y-6">
      <PageHeader
        title="Branches"
        description="Every company location in your organization. Each branch has its own admins and employees."
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <PlusIcon />
            New branch
          </Button>
        }
      />

      <Card>
        <CardContent className="px-0">
          {branchesQuery.isLoading ? (
            <TableSkeleton headers={["Branch", "Address", "Status", "Created", ""]} />
          ) : branchesQuery.isError ? (
            <ErrorState error={branchesQuery.error} onRetry={() => branchesQuery.refetch()} />
          ) : branches.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="No branches yet"
              description="Create your first branch to begin onboarding admins and employees."
              action={
                <Button size="sm" onClick={() => setCreateOpen(true)}>
                  <PlusIcon />
                  New branch
                </Button>
              }
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Branch</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {branches.map((branch) => (
                  <TableRow key={branch.id}>
                    <TableCell>
                      <Link
                        href={`/branches/${branch.id}`}
                        className="font-medium text-foreground hover:underline"
                      >
                        {branch.name}
                      </Link>
                    </TableCell>
                    <TableCell className="max-w-xs truncate text-muted-foreground">
                      {branch.address}
                    </TableCell>
                    <TableCell>
                      <ActiveBadge active={branch.is_active} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(branch.created_at)}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button variant="ghost" size="icon-sm" aria-label="Branch actions" />
                          }
                        >
                          <MoreHorizontalIcon />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem onClick={() => setEditing(branch)}>
                            <PencilIcon />
                            Edit branch
                          </DropdownMenuItem>
                          <DropdownMenuItem render={<Link href={`/branches/${branch.id}`} />}>
                            <Building2 />
                            View details
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <BranchFormDialog open={createOpen} onOpenChange={setCreateOpen} />
      <BranchFormDialog
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
        branch={editing ?? undefined}
      />
    </PageStagger>
  );
}
