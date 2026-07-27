"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeftIcon,
  CalendarPlusIcon,
  ClipboardCheckIcon,
  MailIcon,
  PencilIcon,
  PlaneIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Select } from "@/components/ui/select";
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
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/data-states";
import { ActiveBadge, AttendanceBadge, LeaveTypeBadge } from "@/components/shared/status-badge";
import { ApplyLeaveDialog } from "@/components/leaves/apply-leave-dialog";
import { AllocationDialog } from "@/components/leaves/allocation-dialog";
import { RecordAttendanceDialog } from "@/components/attendance/record-attendance-dialog";
import { useEmployees } from "@/src/hooks/use-employees";
import { useLeaveApplications, useLeaveBalance } from "@/src/hooks/use-leaves";
import { useAttendance } from "@/src/hooks/use-attendance";
import { formatDate, initials } from "@/src/lib/format";

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = [CURRENT_YEAR, CURRENT_YEAR - 1, CURRENT_YEAR - 2].map((y) => ({
  label: String(y),
  value: String(y),
}));

function LeaveBalanceCard({
  employeeId,
  year,
  onEditAllocation,
}: {
  employeeId: string;
  year: number;
  onEditAllocation: (current: number) => void;
}) {
  const balanceQuery = useLeaveBalance(employeeId, year);
  const balance = balanceQuery.data;
  const pct =
    balance && balance.allocation > 0
      ? Math.min(100, Math.round((balance.used / balance.allocation) * 100))
      : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Leave balance</CardTitle>
        <CardAction>
          <Button
            size="sm"
            variant="ghost"
            disabled={balanceQuery.isLoading}
            onClick={() => onEditAllocation(balance?.allocation ?? 0)}
          >
            <PencilIcon />
            Allocation
          </Button>
        </CardAction>
      </CardHeader>
      <Separator />
      <CardContent className="pt-1">
        {balanceQuery.isLoading ? (
          <LoadingState label="Loading balance…" className="py-8" />
        ) : balanceQuery.isError ? (
          <ErrorState error={balanceQuery.error} onRetry={() => balanceQuery.refetch()} />
        ) : balance ? (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div>
                <p className="font-heading text-2xl font-semibold tabular-nums">
                  {balance.allocation}
                </p>
                <p className="text-xs text-muted-foreground">Allocated</p>
              </div>
              <div>
                <p className="font-heading text-2xl font-semibold tabular-nums text-amber-600 dark:text-amber-400">
                  {balance.used}
                </p>
                <p className="text-xs text-muted-foreground">Used</p>
              </div>
              <div>
                <p className="font-heading text-2xl font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                  {balance.remaining}
                </p>
                <p className="text-xs text-muted-foreground">Remaining</p>
              </div>
            </div>
            <div
              className="h-2 w-full overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="text-center text-xs text-muted-foreground">
              {pct}% of {year} annual allocation used
            </p>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

export default function EmployeeDetailPage() {
  const params = useParams<{ employeeId: string }>();
  const employeeId = params.employeeId;

  const employeesQuery = useEmployees();
  const employee = (employeesQuery.data ?? []).find((e) => e.id === employeeId);

  const [year, setYear] = React.useState(CURRENT_YEAR);
  const leavesQuery = useLeaveApplications(employeeId, year);
  const attendanceQuery = useAttendance(employeeId);

  const [applyLeaveOpen, setApplyLeaveOpen] = React.useState(false);
  const [attendanceOpen, setAttendanceOpen] = React.useState(false);
  const [allocationOpen, setAllocationOpen] = React.useState(false);
  const [currentAllocation, setCurrentAllocation] = React.useState(0);

  const backLink = (
    <Link
      href="/employees"
      className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
    >
      <ArrowLeftIcon className="size-3.5" />
      Employees
    </Link>
  );

  const leaves = leavesQuery.data ?? [];
  const attendance = attendanceQuery.data ?? [];

  if (employeesQuery.isLoading) {
    return (
      <div className="space-y-6">
        {backLink}
        <LoadingState label="Loading employee…" />
      </div>
    );
  }

  if (employeesQuery.isError) {
    return (
      <div className="space-y-6">
        {backLink}
        <ErrorState error={employeesQuery.error} onRetry={() => employeesQuery.refetch()} />
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="space-y-6">
        {backLink}
        <EmptyState
          title="Employee not found"
          description="This employee may have been removed, or you may not have access to them."
        />
      </div>
    );
  }

  return (
    <PageStagger className="space-y-6">
      <PageHeader
        eyebrow={backLink}
        title={employee.full_name}
        description={
          <span className="inline-flex items-center gap-1.5">
            <MailIcon className="size-4" />
            {employee.email}
          </span>
        }
        actions={
          <>
            <Button variant="outline" onClick={() => setAttendanceOpen(true)}>
              <ClipboardCheckIcon />
              Attendance
            </Button>
            <Button onClick={() => setApplyLeaveOpen(true)}>
              <CalendarPlusIcon />
              Apply leave
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: profile + balance */}
        <div className="space-y-6">
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-2 text-center">
              <Avatar className="size-16">
                <AvatarFallback className="bg-primary/10 text-lg text-primary">
                  {initials(employee.full_name)}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-heading text-lg font-semibold">{employee.full_name}</p>
                <p className="text-sm text-muted-foreground">{employee.email}</p>
              </div>
              <ActiveBadge active={employee.is_active} />
              <Separator />
              <dl className="w-full space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Joined</dt>
                  <dd className="font-medium">{formatDate(employee.joining_date)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Branch</dt>
                  <dd>
                    <Link
                      href={`/branches/${employee.branch_id}`}
                      className="font-medium text-primary hover:underline"
                    >
                      View branch
                    </Link>
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <LeaveBalanceCard
            employeeId={employeeId}
            year={year}
            onEditAllocation={(current) => {
              setCurrentAllocation(current);
              setAllocationOpen(true);
            }}
          />
        </div>

        {/* Right: leave + attendance */}
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Leave applications</CardTitle>
              <CardAction>
                <div className="w-28">
                  <Select
                    items={YEAR_OPTIONS}
                    value={String(year)}
                    onValueChange={(v) => setYear(Number(v))}
                    aria-label="Filter leave by year"
                  />
                </div>
              </CardAction>
            </CardHeader>
            <Separator />
            <CardContent className="px-0">
              {leavesQuery.isLoading ? (
                <LoadingState />
              ) : leavesQuery.isError ? (
                <ErrorState error={leavesQuery.error} onRetry={() => leavesQuery.refetch()} />
              ) : leaves.length === 0 ? (
                <EmptyState
                  icon={PlaneIcon}
                  title={`No leave in ${year}`}
                  description="Recorded leave applications will appear here."
                  action={
                    <Button size="sm" onClick={() => setApplyLeaveOpen(true)}>
                      <CalendarPlusIcon />
                      Apply leave
                    </Button>
                  }
                />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Type</TableHead>
                      <TableHead>From</TableHead>
                      <TableHead>To</TableHead>
                      <TableHead>Days</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {leaves.map((leave) => (
                      <TableRow key={leave.id}>
                        <TableCell>
                          <LeaveTypeBadge type={leave.leave_type} />
                        </TableCell>
                        <TableCell>{formatDate(leave.start_date)}</TableCell>
                        <TableCell>{formatDate(leave.end_date)}</TableCell>
                        <TableCell className="font-medium tabular-nums">{leave.num_days}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent attendance</CardTitle>
              <CardAction>
                <Button size="sm" variant="ghost" onClick={() => setAttendanceOpen(true)}>
                  <ClipboardCheckIcon />
                  Record
                </Button>
              </CardAction>
            </CardHeader>
            <Separator />
            <CardContent className="px-0">
              {attendanceQuery.isLoading ? (
                <LoadingState />
              ) : attendanceQuery.isError ? (
                <ErrorState
                  error={attendanceQuery.error}
                  onRetry={() => attendanceQuery.refetch()}
                />
              ) : attendance.length === 0 ? (
                <EmptyState
                  icon={ClipboardCheckIcon}
                  title="No attendance records"
                  description="Recorded attendance entries will appear here."
                  action={
                    <Button size="sm" onClick={() => setAttendanceOpen(true)}>
                      <ClipboardCheckIcon />
                      Record attendance
                    </Button>
                  }
                />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {attendance
                      .slice()
                      .sort((a, b) => b.date.localeCompare(a.date))
                      .slice(0, 14)
                      .map((record) => (
                        <TableRow key={record.id}>
                          <TableCell>{formatDate(record.date)}</TableCell>
                          <TableCell>
                            <AttendanceBadge status={record.status} />
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <ApplyLeaveDialog
        open={applyLeaveOpen}
        onOpenChange={setApplyLeaveOpen}
        employeeId={employeeId}
        employeeName={employee.full_name}
      />
      <RecordAttendanceDialog
        open={attendanceOpen}
        onOpenChange={setAttendanceOpen}
        employeeId={employeeId}
        employeeName={employee.full_name}
      />
      <AllocationDialog
        open={allocationOpen}
        onOpenChange={setAllocationOpen}
        employeeId={employeeId}
        year={year}
        currentAllocation={currentAllocation}
      />
    </PageStagger>
  );
}
