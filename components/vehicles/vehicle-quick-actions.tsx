"use client"

import * as React from "react"
import { CalendarCheck, Minus } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { GlassPanel } from "@/components/shared/glass-panel"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
import { useUpdateVehicle } from "@/src/hooks/use-vehicles"
import { getApiErrorMessage } from "@/src/lib/api/errors"
import { useCurrency } from "@/src/hooks/use-currency"
import { compareDecimals, subtractDecimals } from "@/src/lib/decimal"
import { formatDate, todayISO } from "@/src/lib/format"
import type { Vehicle } from "@/src/types/vehicle"

interface VehicleQuickActionsProps {
  vehicle: Vehicle
}

/**
 * The two edits that happen most often in practice — recording a monthly
 * installment paid and logging an inspection — as one-click PATCHes.
 *
 * Each action sends a single-field body, which is exactly what the API's patch
 * semantics want: every other field is omitted and therefore left untouched.
 */
export function VehicleQuickActions({ vehicle }: VehicleQuickActionsProps) {
  const [inspectionDate, setInspectionDate] = React.useState(todayISO)
  // Which quick action is in flight, so only that control shows a spinner.
  const [pendingAction, setPendingAction] = React.useState<"installment" | "inspection" | null>(null)
  const { money } = useCurrency()

  const update = useUpdateVehicle(vehicle.id, {
    onSuccess: () => setPendingAction(null),
    onError: (error) => {
      setPendingAction(null)
      toast.error(getApiErrorMessage(error, "Could not update the vehicle."))
    },
  })

  const isPending = update.isPending
  const { loan_remaining: remaining, monthly_installment: installment } = vehicle
  const canPay =
    remaining !== null &&
    installment !== null &&
    compareDecimals(installment, "0") === 1 &&
    compareDecimals(remaining, "0") === 1

  const recordInstallment = () => {
    if (!canPay) return
    const left = subtractDecimals(remaining, installment) ?? "0.00"
    // The last installment may be larger than what is left; never go below 0.
    const next = compareDecimals(left, "0") === -1 ? "0.00" : left
    setPendingAction("installment")
    update.mutate(
      { loan_remaining: next },
      {
        onSuccess: (updated) => {
          toast.success(
            compareDecimals(updated.loan_remaining ?? "0", "0") === 0
              ? "Loan fully paid"
              : `${money(updated.loan_remaining, updated.branch_id)} left on the loan`,
          )
        },
      },
    )
  }

  const logInspection = () => {
    if (!inspectionDate) return
    setPendingAction("inspection")
    update.mutate(
      { last_inspection_date: inspectionDate },
      {
        onSuccess: (updated) => {
          toast.success(`Inspection logged for ${formatDate(updated.last_inspection_date)}`)
        },
      },
    )
  }

  return (
    <GlassPanel title="Quick actions" className="self-start">
      <div className="space-y-5">
        <div className="space-y-2">
          <p className="text-sm font-medium" id="vehicle-loan-quick-label">
            Loan remaining
          </p>
          {remaining === null ? (
            <p className="text-sm text-muted-foreground">
              Not tracked for this vehicle — edit it to record the loan.
            </p>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <span
                aria-labelledby="vehicle-loan-quick-label"
                className="font-heading text-2xl font-semibold tabular-nums"
                aria-live="polite"
              >
                {pendingAction === "installment" ? <Spinner /> : money(remaining, vehicle.branch_id)}
              </span>
              {canPay && (
                <Button variant="outline" size="sm" disabled={isPending} onClick={recordInstallment}>
                  <Minus />
                  Record installment paid ({money(installment, vehicle.branch_id)})
                </Button>
              )}
              {compareDecimals(remaining, "0") !== 1 && (
                <span className="text-sm text-muted-foreground">Fully paid</span>
              )}
            </div>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="vehicle-inspection-quick">Log an inspection</Label>
          <div className="flex flex-wrap items-center gap-2">
            <Input
              id="vehicle-inspection-quick"
              type="date"
              className="w-40"
              value={inspectionDate}
              disabled={isPending}
              onChange={(event) => setInspectionDate(event.target.value)}
            />
            <Button
              variant="outline"
              disabled={isPending || !inspectionDate}
              onClick={logInspection}
            >
              {pendingAction === "inspection" ? <Spinner /> : <CalendarCheck />}
              Log inspection
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Last logged:{" "}
            {vehicle.last_inspection_date ? formatDate(vehicle.last_inspection_date) : "never"}
          </p>
        </div>
      </div>
    </GlassPanel>
  )
}
