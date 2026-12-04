import { ClockIcon, TriangleAlertIcon } from "lucide-react"

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import {
  describeExpiry,
  formatRegisterDate,
  getExpiryStatus,
  type ExpiryLevel,
} from "@/components/employees/expiry"

const CHIP_STYLES: Record<ExpiryLevel, string> = {
  expired: "border-alarm/30 bg-alarm/10 font-medium text-alarm",
  soon: "border-caution/35 bg-caution/10 font-medium text-caution",
  ok: "border-overlay/10 bg-card text-foreground",
}

const LEVEL_ICONS = {
  expired: TriangleAlertIcon,
  soon: ClockIcon,
  ok: null,
} as const

interface ExpiryChipProps {
  /** `YYYY-MM-DD`, or empty. */
  date: string | null | undefined
  today: Date
}

/**
 * An expiry date as a chip: alarm-red once expired, amber within the warning
 * window, plain otherwise. The tooltip (and screen-reader text) says how long
 * is left, so status never relies on colour alone.
 */
export function ExpiryChip({ date, today }: ExpiryChipProps) {
  const status = getExpiryStatus(date, today)
  if (!status) return null

  const Icon = LEVEL_ICONS[status.level]
  const description = describeExpiry(status)

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <span
            data-expiry={status.level}
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[0.8125rem] leading-none whitespace-nowrap",
              CHIP_STYLES[status.level],
            )}
          />
        }
      >
        {Icon && <Icon aria-hidden className="size-3" />}
        {formatRegisterDate(date)}
        <span className="sr-only">. {description}</span>
      </TooltipTrigger>
      <TooltipContent side="top" sideOffset={6}>
        {description}
      </TooltipContent>
    </Tooltip>
  )
}
