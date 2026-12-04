"use client"

import { CalendarClock, CircleCheck, CircleHelp, TriangleAlert, Truck, type LucideIcon } from "lucide-react"
import Link from "next/link"

import { cn } from "@/lib/utils"
import { formatMakeModel } from "@/src/lib/format"
import type { VehicleListResponse } from "@/src/types/vehicle"
import {
  INSPECTION_INTERVAL_MONTHS,
  describeInspection,
  formatDay,
  summariseFleet,
  type InspectionState,
} from "./compliance"
import {
  OverviewPanel,
  PanelEmpty,
  PanelError,
  PanelSkeleton,
  RowLink,
  StatusBreakdown,
  type QueryState,
} from "./panel"

export const INSPECTION_META: Record<
  InspectionState,
  { label: string; icon: LucideIcon; text: string; bar: string }
> = {
  overdue: { label: "Overdue", icon: TriangleAlert, text: "text-alarm", bar: "bg-alarm/90" },
  "due-soon": { label: "Due soon", icon: CalendarClock, text: "text-bronze", bar: "bg-bronze/90" },
  unrecorded: { label: "Not recorded", icon: CircleHelp, text: "text-mist", bar: "bg-mist/50" },
  current: { label: "In date", icon: CircleCheck, text: "text-ok", bar: "bg-ok/80" },
}

const ORDER: InspectionState[] = ["overdue", "due-soon", "unrecorded", "current"]

/** Vehicle inspections falling due, most urgent first. */
export function FleetPanel({
  query,
  todayIso,
  className,
}: {
  query: QueryState<VehicleListResponse>
  todayIso: string | null
  className?: string
}) {
  const vehicles = query.data?.items ?? []
  const total = query.data?.total ?? 0

  return (
    <OverviewPanel
      title="Fleet inspections"
      icon={Truck}
      description={`Active vehicles, with the next inspection ${INSPECTION_INTERVAL_MONTHS} months after the last`}
      href="/vehicles"
      hrefLabel="Vehicles"
      className={className}
    >
      {query.isLoading || !todayIso ? (
        <PanelSkeleton label="Loading vehicles" />
      ) : query.isError ? (
        <PanelError error={query.error} onRetry={() => query.refetch()} />
      ) : vehicles.length === 0 ? (
        <PanelEmpty
          icon={Truck}
          title="No active vehicles"
          description="Register the fleet to track inspections and EMIs."
          action={
            <Link href="/vehicles" className="text-sm font-medium text-sea underline-offset-4 hover:underline">
              Go to vehicles
            </Link>
          }
        />
      ) : (
        <FleetBody vehicles={vehicles} total={total} todayIso={todayIso} />
      )}
    </OverviewPanel>
  )
}

function FleetBody({
  vehicles,
  total,
  todayIso,
}: {
  vehicles: VehicleListResponse["items"]
  total: number
  todayIso: string
}) {
  const { counts, attention } = summariseFleet(vehicles, todayIso)
  const shown = attention.slice(0, 5)

  return (
    <div className="flex flex-1 flex-col gap-4">
      <StatusBreakdown
        noun="vehicles"
        total={vehicles.length}
        segments={ORDER.map((state) => ({
          key: state,
          label: INSPECTION_META[state].label,
          count: counts[state],
          icon: INSPECTION_META[state].icon,
          bar: INSPECTION_META[state].bar,
          text: INSPECTION_META[state].text,
        }))}
      />

      {shown.length === 0 ? (
        <p className="flex items-center gap-2 rounded-xl bg-ok/[0.07] px-3 py-3 text-sm text-foreground">
          <CircleCheck className="size-4 shrink-0 text-ok" aria-hidden />
          Every active vehicle is inside its inspection window.
        </p>
      ) : (
        <ul className="space-y-0.5" aria-label="Vehicles needing an inspection">
          {shown.map(({ vehicle, status }) => {
            const meta = INSPECTION_META[status.state]
            return (
              <li key={vehicle.id}>
                <RowLink href={`/vehicles/${vehicle.id}`}>
                  <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg bg-white/[0.04]", meta.text)}>
                    <meta.icon className="size-4" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-foreground">
                      {vehicle.registration_number}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {vehicleLine(vehicle)}
                    </span>
                  </span>
                  <span className={cn("shrink-0 text-right text-xs font-medium", meta.text)}>
                    {describeInspection(status)}
                  </span>
                </RowLink>
              </li>
            )
          })}
        </ul>
      )}

      {(attention.length > shown.length || total > vehicles.length) && (
        <p className="mt-auto text-xs text-muted-foreground">
          {attention.length > shown.length && `${attention.length - shown.length} more need a look. `}
          {total > vehicles.length && `Checked the latest ${vehicles.length} of ${total} vehicles.`}
        </p>
      )}
    </div>
  )
}

function vehicleLine(vehicle: VehicleListResponse["items"][number]): string {
  const makeModel = formatMakeModel(vehicle.make, vehicle.model)
  const parts = makeModel === "—" ? [] : [makeModel]
  parts.push(
    vehicle.last_inspection_date
      ? `last inspected ${formatDay(vehicle.last_inspection_date)}`
      : "no inspection date"
  )
  const text = parts.join(", ")
  return text.charAt(0).toUpperCase() + text.slice(1)
}
