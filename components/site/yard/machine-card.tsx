"use client";

import { bays, type Machine } from "@/content/yard-data";
import { cn } from "@/lib/utils";
import { AnimatedNumber } from "./animated-number";
import { StatusText } from "./panel";
import { formatDate, statusMeta } from "./status";

function Bar({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div>
      <div className="flex items-baseline justify-between text-xs">
        <span className="text-mist">{label}</span>
        <span className="font-medium text-foam">
          <AnimatedNumber value={value} />%
        </span>
      </div>
      <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/[0.07]">
        <div
          className={cn(
            "h-full origin-left rounded-full transition-transform duration-1000 ease-out motion-reduce:transition-none",
            tone,
          )}
          style={{ transform: `scaleX(${value / 100})` }}
        />
      </div>
    </div>
  );
}

/** The live card for one machine: status, key reading, utilisation and health. */
export function MachineCard({ machine, className }: { machine: Machine; className?: string }) {
  const meta = statusMeta[machine.status];
  const bay = bays.find((b) => b.id === machine.bayId)?.name ?? machine.bayId;
  const m = machine.metric;

  return (
    <div
      className={cn(
        "rounded-2xl border border-white/[0.1] bg-abyss-deep/75 p-4 shadow-[0_24px_60px_-24px_rgb(0_0_0/0.8)] backdrop-blur-xl",
        className,
      )}
    >
      <div className="grid gap-x-8 sm:grid-cols-[minmax(0,1fr)_15rem]">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs text-mist">
                {machine.id} in {bay}
              </p>
              <h3 className="mt-0.5 truncate font-body text-base font-semibold tracking-normal text-foam">
                {machine.name}
              </h3>
            </div>
            <StatusText
              icon={meta.icon}
              label={meta.label}
              className={cn("mt-0.5 rounded-full bg-white/[0.06] px-2 py-1", meta.text)}
            />
          </div>

          <div className="mt-4 flex items-end gap-6">
            <div>
              <p className="text-xs text-mist">{m.label}</p>
              <p className="mt-0.5 text-3xl font-medium leading-none text-foam">
                <AnimatedNumber value={m.value} decimals={m.decimals} />
                <span className="ml-1 text-base text-mist">{m.unit}</span>
              </p>
            </div>
            {machine.secondary ? (
              <div>
                <p className="text-xs text-mist">{machine.secondary.label}</p>
                <p className="mt-0.5 text-lg leading-none text-foam">
                  <AnimatedNumber value={machine.secondary.value} decimals={machine.secondary.decimals} />
                  <span className="ml-1 text-xs text-mist">{machine.secondary.unit}</span>
                </p>
              </div>
            ) : null}
          </div>

          <p className="mt-3 text-sm text-mist">{machine.note}</p>
        </div>

        <div className="mt-4 flex flex-col justify-end sm:mt-0">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-1">
            <Bar label="Utilisation" value={machine.utilisation} tone="bg-sea" />
            <Bar label="Health" value={machine.health} tone={machine.health < 70 ? "bg-alarm" : "bg-ok"} />
          </div>
          <p className="mt-3 text-xs text-mist">Last service {formatDate(machine.lastService)}</p>
        </div>
      </div>
    </div>
  );
}
