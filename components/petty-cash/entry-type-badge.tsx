import { ArrowDownLeft, ArrowUpRight } from "lucide-react"

import { StatusChip } from "@/components/ui/badge"
import {
  PETTY_CASH_ENTRY_TYPE_LABELS,
  type PettyCashEntryType,
} from "@/src/types/petty-cash"

/**
 * Direction pill for a petty cash entry: a CREDIT tops the float up, a DEBIT
 * spends from it. The arrow carries the same meaning as the colour, so the
 * distinction survives being read in greyscale.
 */
export function EntryTypeBadge({ entryType }: Readonly<{ entryType: PettyCashEntryType }>) {
  const isCredit = entryType === "CREDIT"
  return (
    <StatusChip tone={isCredit ? "ok" : "neutral"}>
      {isCredit ? <ArrowDownLeft aria-hidden className="text-ok" /> : <ArrowUpRight aria-hidden />}
      {PETTY_CASH_ENTRY_TYPE_LABELS[entryType]}
    </StatusChip>
  )
}
