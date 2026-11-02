import { Badge } from "@/components/ui/badge"
import { DetailRow, GlassPanel } from "@/components/shared/glass-panel"
import { CrewCellValue } from "@/components/employees/crew-cell"
import {
  columnsInGroup,
  COLUMN_GROUPS,
  hasTraining,
  type ColumnGroup,
} from "@/components/employees/crew-columns"
import { TRAININGS, type Employee } from "@/src/types/domain"

interface PanelProps {
  employee: Employee
  today: Date
}

function TrainingPanel({ employee }: { employee: Employee }) {
  return (
    <GlassPanel title="Training">
      <dl className="space-y-2.5">
        {TRAININGS.map((training) => (
          <DetailRow key={training.code} label={training.label}>
            {hasTraining(employee, training.code) ? (
              <Badge variant="success">Held</Badge>
            ) : (
              <span className="font-normal text-muted-foreground/60">Not held</span>
            )}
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
          <TrainingPanel key={group.id} employee={employee} />
        ) : (
          <GroupPanel key={group.id} group={group} employee={employee} today={today} />
        ),
      )}
    </div>
  )
}
