import {
  TRAININGS,
  type Employee,
  type EmployeeProfile,
  type TrainingCode,
} from "@/src/types/domain"

export type ColumnGroupId = "identity" | "workPass" | "passport" | "safety" | "training"

export interface ColumnGroup {
  id: ColumnGroupId
  label: string
}

/** Column groups in display order (also the order of the visibility toggles). */
export const COLUMN_GROUPS: readonly ColumnGroup[] = [
  { id: "identity", label: "Identity" },
  { id: "workPass", label: "Work pass" },
  { id: "passport", label: "Passport" },
  { id: "safety", label: "Safety cards" },
  { id: "training", label: "Training" },
]

type ScalarField = Exclude<keyof EmployeeProfile, "trainings">

interface ColumnBase {
  id: string
  /** Compact header as written in the client's sheet. */
  header: string
  /** Longer name for the detail page, when the header is an abbreviation. */
  label?: string
  group: ColumnGroupId
}

interface FieldColumn extends ColumnBase {
  /** `expiry` dates are highlighted when expired or expiring soon. */
  kind: "text" | "date" | "expiry"
  field: ScalarField
}

interface TrainingColumn extends ColumnBase {
  kind: "training"
  code: TrainingCode
}

export type CrewColumn = FieldColumn | TrainingColumn

const FIELD_COLUMNS: readonly FieldColumn[] = [
  { id: "handphone", header: "Handphone", group: "identity", kind: "text", field: "handphone" },
  { id: "email", header: "Email", group: "identity", kind: "text", field: "email" },
  { id: "doa", header: "DOA", label: "Date of arrival (DOA)", group: "identity", kind: "date", field: "arrival_date" },
  { id: "dob", header: "DOB", label: "Date of birth", group: "identity", kind: "date", field: "date_of_birth" },
  { id: "fin", header: "FIN No", group: "workPass", kind: "text", field: "fin_no" },
  { id: "wp", header: "WP No", label: "Work permit no.", group: "workPass", kind: "text", field: "work_permit_no" },
  { id: "wp-exp", header: "WP Exp", label: "Work permit expiry", group: "workPass", kind: "expiry", field: "work_permit_expiry" },
  { id: "passport", header: "Passport No", group: "passport", kind: "text", field: "passport_no" },
  { id: "pp-exp", header: "PP Expiry", label: "Passport expiry", group: "passport", kind: "expiry", field: "passport_expiry" },
  { id: "cg", header: "C&G Pass", label: "C&G pass date", group: "safety", kind: "date", field: "cg_pass_date" },
  { id: "bond-exp", header: "S. Bond Expiry", label: "Security bond expiry", group: "safety", kind: "expiry", field: "security_bond_expiry" },
  { id: "ssic-assess", header: "SCCC/SSIC Assessment", label: "SCCC/SSIC date of assessment", group: "safety", kind: "date", field: "ssic_assessment_date" },
  { id: "ssic-g", header: "SSSC/SSIC-G No", group: "safety", kind: "text", field: "ssic_g_no" },
  { id: "ssic-exp", header: "SSIC Expiry", group: "safety", kind: "expiry", field: "ssic_expiry" },
  { id: "ssic-h", header: "SSIC-H", label: "SSIC-H no.", group: "safety", kind: "text", field: "ssic_h_no" },
  { id: "ssic-h-exp", header: "SSIC-H Expiry", group: "safety", kind: "expiry", field: "ssic_h_expiry" },
]

const TRAINING_COLUMNS: readonly TrainingColumn[] = TRAININGS.map((training) => ({
  id: `training-${training.code}`,
  header: training.label,
  group: "training",
  kind: "training",
  code: training.code,
}))

/** Every register column after No / Name, in sheet order. */
export const CREW_COLUMNS: readonly CrewColumn[] = [...FIELD_COLUMNS, ...TRAINING_COLUMNS]

/** The columns whose dates are document expiries (drive alerts and figures). */
export const EXPIRY_COLUMNS: readonly FieldColumn[] = FIELD_COLUMNS.filter(
  (column) => column.kind === "expiry",
)

export function columnsInGroup(
  group: ColumnGroupId,
  columns: readonly CrewColumn[] = CREW_COLUMNS,
): CrewColumn[] {
  return columns.filter((column) => column.group === group)
}

export function visibleColumns(visibleGroups: ReadonlySet<ColumnGroupId>): CrewColumn[] {
  return CREW_COLUMNS.filter((column) => visibleGroups.has(column.group))
}

/** True when the employee holds the training this column represents. */
export function hasTraining(employee: Employee, code: TrainingCode): boolean {
  return employee.trainings.includes(code)
}

export const TRAINING_TICK = "✓"

/** Raw, unformatted cell value used for export: ISO date, text, or a tick. */
export function exportValue(column: CrewColumn, employee: Employee): string {
  if (column.kind === "training") {
    return hasTraining(employee, column.code) ? TRAINING_TICK : ""
  }
  return employee[column.field] ?? ""
}

export interface GroupSpan extends ColumnGroup {
  span: number
}

/** Header-row spans for the visible columns, one per visible group. */
export function columnGroupSpans(columns: readonly CrewColumn[]): GroupSpan[] {
  return COLUMN_GROUPS.map((group) => ({
    ...group,
    span: columnsInGroup(group.id, columns).length,
  })).filter((group) => group.span > 0)
}

/** First visible column of each group, where a divider is drawn. */
export function groupStartIds(columns: readonly CrewColumn[]): Set<string> {
  return new Set(
    COLUMN_GROUPS.flatMap((group) => columnsInGroup(group.id, columns).slice(0, 1)).map(
      (column) => column.id,
    ),
  )
}
