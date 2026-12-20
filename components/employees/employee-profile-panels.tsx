import { Badge } from "@/components/ui/badge"
import { DetailRow, GlassPanel } from "@/components/shared/glass-panel"
import { CrewCellValue } from "@/components/employees/crew-cell"
import {
  columnsInGroup,
  COLUMN_GROUPS,
  otherTrainings,
  trainingRecord,
  type ColumnGroup,
} from "@/components/employees/crew-columns"
import { ExpiryChip } from "@/components/employees/expiry-chip"
import { formatRegisterDate } from "@/components/employees/expiry"
import { TRAININGS, type Employee, type TrainingRecord } from "@/src/types/domain"

interface PanelProps {
  employee: Employee
  today: Date
}

function TrainingDetails({ training, today }: { training: TrainingRecord; today: Date }) {
  const parts = [
    training.card_no ? `Card ${training.card_no}` : null,
    training.issue_date ? `Issued ${formatRegisterDate(training.issue_date)}` : null,
  ].filter(Boolean)
  return (
    <span className="flex flex-wrap items-center justify-end gap-1.5 text-right">
      {parts.length > 0 && <span className="text-xs font-normal text-muted-foreground">{parts.join(" · ")}</span>}
      {training.expiry_date ? (
        <ExpiryChip date={training.expiry_date} today={today} />
      ) : (
        <Badge variant="success">Held</Badge>
      )}
    </span>
  )
}

function TrainingPanel({ employee, today }: PanelProps) {
  return (
    <GlassPanel title="Training">
      <dl className="space-y-2.5">
        {TRAININGS.map((training) => {
          const held = trainingRecord(employee, training.code)
          return (
            <DetailRow key={training.code} label={training.label}>
              {held ? (
                <TrainingDetails training={held} today={today} />
              ) : (
                <span className="font-normal text-muted-foreground/60">Not held</span>
              )}
            </DetailRow>
          )
        })}
        {otherTrainings(employee).map((training) => (
          <DetailRow key={training.course} label={training.course}>
            <TrainingDetails training={training} today={today} />
          </DetailRow>
        ))}
      </dl>
    </GlassPanel>
  )
}

function GroupPanel({ group, employee, today }: PanelProps & { group: ColumnGroup }) {
  return (
    <GlassPanel title={group.label}>
      <dl className="space-y-2.5">
        {group.id === "identity" && (
          <DetailRow label="Nationality">{employee.nationality ?? "—"}</DetailRow>
        )}
        {columnsInGroup(group.id).map((column) => (
          <DetailRow key={column.id} label={column.label ?? column.header}>
            <CrewCellValue column={column} employee={employee} today={today} />
          </DetailRow>
        ))}
      </dl>
    </GlassPanel>
  )
}

/** Every crew-register field as grouped panels, with the same expiry chips as the table. */
export function EmployeeProfilePanels({ employee, today }: PanelProps) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
      {COLUMN_GROUPS.map((group) =>
        group.id === "training" ? (
          <TrainingPanel key={group.id} employee={employee} today={today} />
        ) : (
          <GroupPanel key={group.id} group={group} employee={employee} today={today} />
        ),
      )}
    </div>
  )
}
