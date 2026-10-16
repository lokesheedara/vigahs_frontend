"use client"

import Link from "next/link"
import { Building2, ShieldCheck } from "lucide-react"

import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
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
import { useBranches } from "@/src/hooks/use-branches"
import { useAdmins } from "@/src/hooks/use-admins"
import { formatDate, formatRelative, initials } from "@/src/lib/format"

/** Organisation-wide overview under the launcher: branches and recent admins. */
export function RootAdminDashboard() {
  const branchesQuery = useBranches()
  const adminsQuery = useAdmins()

  const branches = branchesQuery.data ?? []
  const admins = adminsQuery.data ?? []

  return (
    <PageStagger className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Branches */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Branches</CardTitle>
            <CardAction>
              <Button variant="outline" size="sm" render={<Link href="/branches" />}>
                Manage branches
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
              <Button variant="outline" size="sm" render={<Link href="/admins" />}>
                All admins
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
