import * as React from "react"

import { KpiCard, type KpiCardProps } from "@/components/shared/stat-card"

export interface Kpi extends Omit<KpiCardProps, "label" | "value" | "loading"> {
  label: string
  /** `null` while loading (skeleton); `undefined` if it could not be fetched (dash). */
  value: React.ReactNode | null | undefined
}

const PLACEHOLDER = "—"

/** The row of KPI cards at the top of a module page, as a description list. */
export function KpiRow({ items, label }: Readonly<{ items: readonly Kpi[]; label: string }>) {
  return (
    <section aria-label={label}>
      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {items.map(({ value, ...item }) => (
          <KpiCard
            key={item.label}
            {...item}
            asDescription
            value={value ?? PLACEHOLDER}
            loading={value === null}
          />
        ))}
      </dl>
    </section>
  )
}
