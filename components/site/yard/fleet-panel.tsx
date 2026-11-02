"use client";

import { machineStatuses } from "@/content/yard-data";
import { cn } from "@/lib/utils";
import { AnimatedNumber } from "./animated-number";
import { statusMeta } from "./status";
import { useYard } from "./yard-provider";

/** Stacked bar of equipment by status, labelled directly with icon and count. */
export function StatusBreakdown({ className }: { className?: string }) {
  const { machines } = useYard();
  const total = machines.length;
  const counts = machineStatuses.map((s) => ({ s, n: machines.filter((m) => m.status === s).length })).filter((c) => c.n > 0);

  return (
    <div className={className}>
      <div className="flex h-2.5 gap-1 overflow-hidden rounded-full" role="img" aria-label={counts.map((c) => `${c.n} ${statusMeta[c.s].label.toLowerCase()}`).join(", ")}>
        {counts.map((c) => (
          <span key={c.s} className={cn("h-full rounded-full", statusMeta[c.s].bg)} style={{ flexGrow: c.n, opacity: c.s === "idle" ? 0.5 : 0.9 }} />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
        {counts.map((c) => {
          const meta = statusMeta[c.s];
          const Icon = meta.icon;
          return (
            <li key={c.s} className="inline-flex items-center gap-1.5 text-mist">
              <Icon className={cn("size-3.5", meta.text)} aria-hidden />
              <span className="tabular-nums text-foam">{c.n}</span> {meta.label.toLowerCase()}
            </li>
          );
        })}
        <li className="text-mist">
          of <span className="tabular-nums text-foam">{total}</span> units
        </li>
      </ul>
    </div>
  );
}

/** Equipment list that follows the status filter and selects on the map. */
export function FleetList() {
  const { machines, isVisible, selectedId, select, filter, clearFilter } = useYard();
  const shown = machines.filter(isVisible);

  if (shown.length === 0) {
    return (
      <p className="py-6 text-sm text-mist">
        No equipment matches this filter.{" "}
        <button type="button" onClick={clearFilter} className="text-sea underline-offset-4 hover:underline">
          Show all equipment
        </button>
      </p>
    );
  }

  return (
    <ul className="-mx-2 max-h-[26rem] space-y-0.5 overflow-y-auto pr-1" aria-label={filter.length ? `Equipment, filtered to ${filter.join(", ")}` : "All equipment"} data-lenis-prevent>
      {shown.map((m) => {
        const meta = statusMeta[m.status];
        const Icon = meta.icon;
        const active = m.id === selectedId;
        return (
          <li key={m.id}>
            <button
              type="button"
              onClick={() => select(m.id)}
              aria-pressed={active}
              className={cn(
                "grid w-full grid-cols-[1.25rem_1fr_auto] items-center gap-3 rounded-xl px-2 py-2.5 text-left transition-colors",
                "outline-none focus-visible:ring-2 focus-visible:ring-sea",
                active ? "bg-sea/10" : "hover:bg-white/[0.04]"
              )}
            >
              <Icon className={cn("size-4", meta.text)} aria-label={meta.label} />
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-foam">{m.name}</span>
                <span className="block truncate text-xs text-mist">
                  {m.id}, {meta.label.toLowerCase()}
                </span>
              </span>
              <span className="text-right">
                <span className="block text-sm text-foam">
                  <AnimatedNumber value={m.metric.value} decimals={m.metric.decimals} />
                  <span className="ml-1 text-xs text-mist">{m.metric.unit}</span>
                </span>
                <span className="mt-1 block h-0.5 w-16 overflow-hidden rounded-full bg-white/[0.07]" aria-hidden>
                  <span className="block h-full origin-left bg-sea/70 transition-transform duration-1000" style={{ transform: `scaleX(${m.utilisation / 100})` }} />
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
