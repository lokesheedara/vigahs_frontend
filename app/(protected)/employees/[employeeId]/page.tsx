"use client";

import { courseLabel } from "@/components/employees/crew-columns";
import { EmployeePhoto } from "@/components/employees/employee-photo";
import { AttachmentsEditor } from "@/components/shared/attachments-editor";
import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  CalendarPlusIcon,
  ClipboardCheckIcon,
  MailIcon,
  PencilIcon,
  UsersIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { GlassPanel } from "@/components/shared/glass-panel";
import { PageHeader } from "@/components/shared/page-header";
import { PageStagger } from "@/components/shared/page-stagger";
import { ActiveBadge } from "@/components/shared/status-badge";
import { BackLink, DetailDivider, DetailFallback } from "@/components/module-kit/detail-fallback";
import { ApplyLeaveDialog } from "@/components/leaves/apply-leave-dialog";
import { AllocationDialog } from "@/components/leaves/allocation-dialog";
import { RecordAttendanceDialog } from "@/components/attendance/record-attendance-dialog";
import { AttendancePanel, LeavePanel } from "@/components/employees/employee-activity-panels";
import { EmployeeFormDialog } from "@/components/employees/employee-form-dialog";
import { EmployeeProfilePanels } from "@/components/employees/employee-profile-panels";
import { LeaveBalanceCard } from "@/components/employees/leave-balance-card";
import { useEmployee } from "@/src/hooks/use-employees";
import { useLeaveApplications } from "@/src/hooks/use-leaves";
import { useAttendance } from "@/src/hooks/use-attendance";
import { formatDate, initials } from "@/src/lib/format";

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = [CURRENT_YEAR, CURRENT_YEAR - 1, CURRENT_YEAR - 2].map((y) => ({
  label: String(y),
  value: String(y),
}));

export default function EmployeeDetailPage() {
  const params = useParams<{ employeeId: string }>();
  const employeeId = params.employeeId;

  const employeeQuery = useEmployee(employeeId);
  const employee = employeeQuery.data;
  const [today] = React.useState(() => new Date());
  const [editOpen, setEditOpen] = React.useState(false);

  const [year, setYear] = React.useState(CURRENT_YEAR);
  const leavesQuery = useLeaveApplications(employeeId, year);
  const attendanceQuery = useAttendance(employeeId);

  const [applyLeaveOpen, setApplyLeaveOpen] = React.useState(false);
  const [attendanceOpen, setAttendanceOpen] = React.useState(false);
  const [allocationOpen, setAllocationOpen] = React.useState(false);
  const [currentAllocation, setCurrentAllocation] = React.useState(0);

  if (employeeQuery.isLoading || employeeQuery.isError) {
    return (
      <DetailFallback
        listHref="/employees"
        listLabel="Employees"
        isLoading={employeeQuery.isLoading}
        error={employeeQuery.error}
        onRetry={() => employeeQuery.refetch()}
        loadingLabel="Loading employee…"
        icon={UsersIcon}
        notFound={{
          title: "Employee not found",
          description: "This employee may have been removed, or the link is no longer valid.",
        }}
        forbidden={{
          title: "No access to this employee",
          description: "This employee belongs to another branch, so you cannot view them.",
        }}
      />
    );
  }

  if (!employee) return null;

  return (
    <PageStagger className="space-y-6">
      <PageHeader
        eyebrow={<BackLink href="/employees">Employees</BackLink>}
        title={employee.full_name}
        description={
          employee.email ? (
            <span className="inline-flex items-center gap-1.5">
              <MailIcon className="size-4" />
              {employee.email}
            </span>
          ) : (
            employee.nationality ?? undefined
          )
        }
        actions={
          <>
            <Button variant="outline" onClick={() => setEditOpen(true)}>
              <PencilIcon />
              Edit
            </Button>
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

      <EmployeeProfilePanels employee={employee} today={today} />

      <GlassPanel title="Documents">
        <AttachmentsEditor
          owner="employees"
          ownerId={employee.id}
          courseOptions={employee.trainings.map((training) => {
            const label = courseLabel(training.course);
            return { value: label, label };
          })}
          idPrefix="employee-documents"
        />
      </GlassPanel>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: profile + balance */}
        <div className="space-y-6">
          <GlassPanel>
            <div className="flex flex-col items-center gap-3 py-2 text-center">
              <EmployeePhoto employee={employee} />
              <div>
                <p className="font-heading text-lg font-medium">{employee.full_name}</p>
                {employee.email && (
                  <p className="text-sm text-muted-foreground">{employee.email}</p>
                )}
              </div>
              <ActiveBadge active={employee.is_active} />
              <div className="w-full">
                <DetailDivider />
              </div>
              <dl className="w-full space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Added</dt>
                  <dd className="font-medium">{formatDate(employee.joining_date)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Branch</dt>
                  <dd>
                    <Link
                      href={`/branches/${employee.branch_id}`}
                      className="font-medium text-sea hover:underline"
                    >
                      View branch
                    </Link>
                  </dd>
                </div>
              </dl>
            </div>
          </GlassPanel>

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
          <LeavePanel
            query={leavesQuery}
            year={year}
            yearOptions={YEAR_OPTIONS}
            onYearChange={setYear}
            onApply={() => setApplyLeaveOpen(true)}
          />
          <AttendancePanel query={attendanceQuery} onRecord={() => setAttendanceOpen(true)} />
        </div>
      </div>

      <EmployeeFormDialog open={editOpen} onOpenChange={setEditOpen} employee={employee} />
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
