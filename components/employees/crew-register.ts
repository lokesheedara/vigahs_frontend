import { EXPIRY_COLUMNS } from "@/components/employees/crew-columns"
import {
  getExpiryStatus,
  needsAttention,
  type ExpiryLevel,
  type ExpiryStatus,
} from "@/components/employees/expiry"
import type { Employee } from "@/src/types/domain"

/** Group label for employees with no nationality on record. */
export const UNSPECIFIED_NATIONALITY = "UNSPECIFIED"

export interface CrewFilters {
  search: string
  /** A normalised nationality, or null for all. */
  nationality: string | null
  /** Only workers with an expired document or one expiring soon. */
  expiringOnly: boolean
}

export const NO_CREW_FILTERS: CrewFilters = { search: "", nationality: null, expiringOnly: false }

export interface CrewRow {
  /** Running number across the whole (filtered) register. */
  no: number
  employee: Employee
}

export interface CrewGroup {
  nationality: string
  rows: CrewRow[]
}

export interface CrewFigures {
  headcount: number
  inactive: number
  nationalities: number
  /** Documents expiring within the warning window (not yet expired). */
  expiringSoon: number
  /** Documents already past expiry. */
  expired: number
}

export function nationalityOf(employee: Employee): string {
  return employee.nationality?.trim().toUpperCase() || UNSPECIFIED_NATIONALITY
}

/** Expiry status of each expiry-type document the employee has a date for. */
export function documentStatuses(employee: Employee, today: Date): ExpiryStatus[] {
  return EXPIRY_COLUMNS.map((column) => getExpiryStatus(employee[column.field], today)).filter(
    (status): status is ExpiryStatus => status !== null,
  )
}

/** Alerts only matter for people still on the books. */
function hasAlert(employee: Employee, today: Date): boolean {
  return employee.is_active && documentStatuses(employee, today).some(needsAttention)
}

function matchesSearch(employee: Employee, query: string): boolean {
  if (!query) return true
  return [employee.full_name, employee.fin_no, employee.work_permit_no, employee.passport_no].some(
    (value) => value?.toLowerCase().includes(query),
  )
}

export function filterCrew(
  employees: readonly Employee[],
  filters: CrewFilters,
  today: Date,
): Employee[] {
  const query = filters.search.trim().toLowerCase()
  return employees.filter(
    (employee) =>
      matchesSearch(employee, query) &&
      (filters.nationality === null || nationalityOf(employee) === filters.nationality) &&
      (!filters.expiringOnly || hasAlert(employee, today)),
  )
}

/** Nationalities alphabetically, with "unspecified" always last. */
function compareNationality(a: string, b: string): number {
  if (a === b) return 0
  if (a === UNSPECIFIED_NATIONALITY) return 1
  if (b === UNSPECIFIED_NATIONALITY) return -1
  return a.localeCompare(b)
}

export function nationalityOptions(employees: readonly Employee[]): string[] {
  return [...new Set(employees.map(nationalityOf))].sort(compareNationality)
}

/** Group by nationality (header rows) and number the workers 1..n across groups. */
export function groupByNationality(employees: readonly Employee[]): CrewGroup[] {
  const byNationality = new Map<string, Employee[]>()
  for (const employee of employees) {
    const key = nationalityOf(employee)
    byNationality.set(key, [...(byNationality.get(key) ?? []), employee])
  }

  let no = 0
  return [...byNationality.keys()].sort(compareNationality).map((nationality) => ({
    nationality,
    rows: (byNationality.get(nationality) ?? []).map((employee) => ({ no: ++no, employee })),
  }))
}

function countLevel(employees: readonly Employee[], today: Date, level: ExpiryLevel): number {
  return employees
    .filter((employee) => employee.is_active)
    .flatMap((employee) => documentStatuses(employee, today))
    .filter((status) => status.level === level).length
}

export function computeCrewFigures(employees: readonly Employee[], today: Date): CrewFigures {
  const active = employees.filter((employee) => employee.is_active)
  return {
    headcount: active.length,
    inactive: employees.length - active.length,
    nationalities: new Set(active.map(nationalityOf)).size,
    expiringSoon: countLevel(employees, today, "soon"),
    expired: countLevel(employees, today, "expired"),
  }
}
