"use client"

import * as React from "react"
import {
  CalendarClockIcon,
  CalendarX2Icon,
  GlobeIcon,
  PlusIcon,
  SearchXIcon,
  UsersIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Select, type SelectOption } from "@/components/ui/select"
import { EmptyState, ErrorState, TableSkeleton } from "@/components/shared/data-states"
import { buildCrewCsv, downloadCsv } from "@/components/employees/crew-csv"
import {
  COLUMN_GROUPS,
  visibleColumns,
  type ColumnGroupId,
} from "@/components/employees/crew-columns"
import {
  computeCrewFigures,
  filterCrew,
  groupByNationality,
  nationalityOptions,
  NO_CREW_FILTERS,
  type CrewFigures,
  type CrewFilters,
} from "@/components/employees/crew-register"
import { CrewTable } from "@/components/employees/crew-table"
import { CrewToolbar } from "@/components/employees/crew-toolbar"
import { EmployeeFormDialog } from "@/components/employees/employee-form-dialog"
import { EXPIRY_WARNING_DAYS } from "@/components/employees/expiry"
import { KpiRow, type Kpi } from "@/components/module-kit/kpi-row"
import { ListCount, ListPanel } from "@/components/module-kit/list-panel"
import { useBranches } from "@/src/hooks/use-branches"
import { useBranchScope } from "@/src/hooks/use-branch-scope"
import { useCreateIntent } from "@/src/hooks/use-create-intent"
import { useEmployees } from "@/src/hooks/use-employees"
import { todayISO } from "@/src/lib/format"

const ALL_BRANCHES = "__all_branches__"
const LOADING_HEADERS = ["No", "Name", "Handphone", "FIN No", "WP No", "WP Exp", "Passport No"]
const ALL_GROUPS: ReadonlySet<ColumnGroupId> = new Set(COLUMN_GROUPS.map((group) => group.id))

/** Register figures as KPI cards; `null` values show a skeleton while loading. */
function crewKpis(figures: CrewFigures, isLoading: boolean): Kpi[] {
  const value = (n: number) => (isLoading ? null : n)
  return [
    {
      label: "Headcount",
      icon: UsersIcon,
      value: value(figures.headcount),
      caption: figures.inactive > 0 ? `${figures.inactive} inactive` : "Active workers",
      tone: "ok",
    },
    { label: "Nationalities", icon: GlobeIcon, value: value(figures.nationalities) },
    {
      label: `Expiring in ${EXPIRY_WARNING_DAYS} days`,
      icon: CalendarClockIcon,
      value: value(figures.expiringSoon),
      caption: "Passes and cards",
      tone: figures.expiringSoon > 0 ? "caution" : undefined,
    },
    {
      label: "Expired documents",
      icon: CalendarX2Icon,
      value: value(figures.expired),
      caption: "Need renewal now",
      tone: figures.expired > 0 ? "alarm" : "ok",
    },
  ]
}

interface CrewResultsProps {
  state: { isLoading: boolean; isError: boolean; error: unknown; refetch: () => unknown }
  hasEmployees: boolean
  shown: number
  onCreate: () => void
  onClearFilters: () => void
  /** The table, rendered once there are rows to show. */
  children: React.ReactNode
}

/** Loading, error, the two empty states, or the register table. */
function CrewResults({ state, hasEmployees, shown, onCreate, onClearFilters, children }: CrewResultsProps) {
  if (state.isLoading) return <TableSkeleton headers={LOADING_HEADERS} />
  if (state.isError) return <ErrorState error={state.error} onRetry={() => state.refetch()} />
  if (!hasEmployees) {
    return (
      <EmptyState
        icon={UsersIcon}
        title="No employees yet"
        description="Add your first worker to start the crew register."
        action={
          <Button size="sm" onClick={onCreate}>
            <PlusIcon />
            Add employee
          </Button>
        }
      />
    )
  }
  if (shown === 0) {
    return (
      <EmptyState
        icon={SearchXIcon}
        title="No workers match"
        description="Try a different search, or clear the filters."
        action={
          <Button size="sm" variant="outline" onClick={onClearFilters}>
            Clear filters
          </Button>
        }
      />
    )
  }
  return <>{children}</>
}

/**
 * The crew register: KPI cards, filters and the grouped table. A branch
 * ADMIN (or a root admin viewing as a branch) sees that branch only; a root
 * admin on the company view can narrow by branch.
 */
export function EmployeeManager() {
  const { isRoot, branchId } = useBranchScope()
  const branchesQuery = useBranches(isRoot)
  const [branchFilter, setBranchFilter] = React.useState<string | undefined>()
  const scopedBranchId = branchId ?? (isRoot ? branchFilter : undefined)

  const employeesQuery = useEmployees(scopedBranchId ? { branch_id: scopedBranchId } : {})
  const employees = React.useMemo(() => employeesQuery.data ?? [], [employeesQuery.data])

  const [today] = React.useState(() => new Date())
  const [filters, setFilters] = React.useState<CrewFilters>(NO_CREW_FILTERS)
  const [visibleGroups, setVisibleGroups] = React.useState(ALL_GROUPS)
  const [createOpen, setCreateOpen] = React.useState(false)
  useCreateIntent("employee", () => setCreateOpen(true))

  const columns = React.useMemo(() => visibleColumns(visibleGroups), [visibleGroups])
  const groups = React.useMemo(
    () => groupByNationality(filterCrew(employees, filters, today)),
    [employees, filters, today],
  )
  const figures = React.useMemo(() => computeCrewFigures(employees, today), [employees, today])
  const nationalities = React.useMemo(() => nationalityOptions(employees), [employees])
  const shown = groups.reduce((total, group) => total + group.rows.length, 0)

  const toggleGroup = (group: ColumnGroupId) =>
    setVisibleGroups((current) => {
      const next = new Set(current)
      if (!next.delete(group)) next.add(group)
      return next
    })

  const exportCsv = () =>
    downloadCsv(`crew-register-${todayISO()}.csv`, buildCrewCsv(groups, columns))

  const branchItems: SelectOption[] = [
    { value: ALL_BRANCHES, label: "All branches" },
    ...(branchesQuery.data ?? []).map((branch) => ({ value: branch.id, label: branch.name })),
  ]
  const showBranchFilter = isRoot && !branchId
  const isLoading = employeesQuery.isLoading

  return (
    <div className="flex flex-col gap-6">
      <KpiRow label="Crew at a glance" items={crewKpis(figures, isLoading)} />

      <ListPanel
        label="Crew register"
        toolbar={
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <CrewToolbar
                filters={filters}
                onFiltersChange={setFilters}
                nationalities={nationalities}
                visibleGroups={visibleGroups}
                onToggleGroup={toggleGroup}
                onExport={exportCsv}
                exportDisabled={shown === 0}
              >
                {showBranchFilter && (
                  <Select
                    aria-label="Filter by branch"
                    className="w-48"
                    items={branchItems}
                    value={branchFilter ?? ALL_BRANCHES}
                    onValueChange={(next) => setBranchFilter(next === ALL_BRANCHES ? undefined : next)}
                  />
                )}
              </CrewToolbar>
            </div>
            <Button onClick={() => setCreateOpen(true)}>
              <PlusIcon />
              Add employee
            </Button>
          </div>
        }
      >
        <div className="flex flex-col gap-4">
          {employeesQuery.isSuccess && (
            <ListCount value={shown} singular="worker in view" plural="workers in view" />
          )}
          <CrewResults
            state={employeesQuery}
            hasEmployees={employees.length > 0}
            shown={shown}
            onCreate={() => setCreateOpen(true)}
            onClearFilters={() => setFilters(NO_CREW_FILTERS)}
          >
            <CrewTable groups={groups} columns={columns} today={today} />
          </CrewResults>
        </div>
      </ListPanel>

      <EmployeeFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        branches={showBranchFilter ? branchesQuery.data ?? [] : undefined}
        lockedBranchId={branchId}
        nationalities={nationalities}
      />
    </div>
  )
}
