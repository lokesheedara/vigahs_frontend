"use client"

import {
  describeInspection,
  INSPECTION_INTERVAL_MONTHS,
  inspectionStatus,
  type InspectionState,
} from "@/components/dashboard/overview/compliance"
import { useSingaporeToday } from "@/components/dashboard/overview/use-singapore-today"
import { ProgressLine } from "@/components/module-kit/item-tile"
import type { ProgressTone } from "@/components/shared/meter"

const CYCLE_DAYS = (INSPECTION_INTERVAL_MONTHS * 365) / 12
const LABEL = "Inspection cycle"

const STATE_TONE: Record<InspectionState, ProgressTone> = {
  overdue: "alarm",
  "due-soon": "caution",
  current: "accent",
  unrecorded: "muted",
}

/**
 * How far an asset is through its yearly inspection cycle: full and red once
 * overdue, amber when due soon.
 */
export function InspectionProgress({ lastInspection }: Readonly<{ lastInspection: string | null }>) {
  const today = useSingaporeToday()
  if (!today) return <ProgressLine value={0} label={LABEL} tone="muted" />

  const status = inspectionStatus(lastInspection, today.iso)
  const elapsed = status.daysUntil === null ? 0 : ((CYCLE_DAYS - status.daysUntil) / CYCLE_DAYS) * 100
  return (
    <ProgressLine
      value={elapsed}
      label={LABEL}
      caption={describeInspection(status)}
      tone={STATE_TONE[status.state]}
    />
  )
}
