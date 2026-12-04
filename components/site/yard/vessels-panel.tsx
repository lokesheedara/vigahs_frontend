"use client";

import { Anchor, Ship } from "lucide-react";
import { AnimatedNumber } from "./animated-number";
import { useYard } from "./yard-provider";

/** Vessels with machinery under repair, with the job and its live progress. */
export function VesselsList() {
  const { vessels } = useYard();
  return (
    <ol className="space-y-4">
      {vessels.map((v) => (
        <li key={v.id} className="grid grid-cols-[2.25rem_1fr] gap-3">
          <span className="grid size-9 place-items-center rounded-xl bg-white/[0.05] text-sea ring-1 ring-white/[0.06]">
            {v.location.startsWith("Berth") ? <Ship className="size-4" aria-hidden /> : <Anchor className="size-4" aria-hidden />}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <p className="text-sm font-medium text-foam">
                {v.name} <span className="font-normal text-mist">{v.type}</span>
              </p>
              <p className="text-xs text-mist">{v.location}</p>
            </div>
            <p className="mt-0.5 truncate text-sm text-mist">{v.job}</p>
            <div className="mt-2 flex items-center gap-3">
              <div
                className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]"
                role="progressbar"
                aria-label={`${v.name} repair progress`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(v.progress)}
              >
                <div
                  className="h-full origin-left rounded-full bg-gradient-to-r from-sea/50 to-sea transition-transform duration-1000 ease-out motion-reduce:transition-none"
                  style={{ transform: `scaleX(${v.progress / 100})` }}
                />
              </div>
              <span className="w-10 text-right text-xs text-foam">
                <AnimatedNumber value={v.progress} />%
              </span>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
