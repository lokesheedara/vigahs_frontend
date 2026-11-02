import { CheckIcon } from "lucide-react"

import { ExpiryChip } from "@/components/employees/expiry-chip"
import { formatRegisterDate } from "@/components/employees/expiry"
import { hasTraining, type CrewColumn } from "@/components/employees/crew-columns"
import type { Employee } from "@/src/types/domain"

const EMPTY = <span className="text-muted-foreground/50">—</span>

interface CrewCellValueProps {
  column: CrewColumn
  employee: Employee
  today: Date
}

/** Renders one register value by column kind; shared by the table and detail page. */
export function CrewCellValue({ column, employee, today }: CrewCellValueProps) {
  if (column.kind === "training") {
    return hasTraining(employee, column.code) ? (
      <CheckIcon aria-label={`${column.header}: held`} className="mx-auto size-4 text-ok" />
    ) : null
  }

  const value = employee[column.field]
  if (!value) return EMPTY
  if (column.kind === "expiry") return <ExpiryChip date={value} today={today} />
  return column.kind === "date" ? <>{formatRegisterDate(value)}</> : <>{value}</>
}
