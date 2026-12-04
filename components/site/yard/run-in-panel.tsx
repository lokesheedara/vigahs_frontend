"use client";

import { motion, useReducedMotion } from "framer-motion";
import { featuredRun, runReadings } from "@/content/yard-data";
import { cn } from "@/lib/utils";
import { PALETTE_VAR } from "../palette-colors";
import { AnimatedNumber } from "./animated-number";
import { formatNumber } from "./status";
import { TICK_MS, useYard } from "./yard-provider";

const W = 360;
const H = 132;
const Y_MAX = 2250;

const yOf = (v: number) => H - (v / Y_MAX) * (H - 8) - 2;

/**
 * Trace of the engine speed, drawn as it arrives: each new point slides in from
 * the right over one tick, and the leading dot eases to the new reading.
 */
export function RunInTrace({ className }: { className?: string }) {
  const { trace, tick } = useYard();
  const reduce = useReducedMotion();
  const step = W / (trace.length - 2);
  const coords = trace.map((v, i) => [i * step - step, yOf(v)] as const);
  const line = coords.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `${line} L${coords[coords.length - 1][0].toFixed(1)},${H} L${coords[0][0].toFixed(1)},${H} Z`;
  const last = coords[coords.length - 1][1];
  const ratedY = yOf(featuredRun.ratedRpm);
  const tripY = yOf(featuredRun.tripRpm);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={cn("h-auto w-full overflow-visible", className)} role="img" aria-label={`Engine speed for the last ${trace.length} readings, now ${formatNumber(trace[trace.length - 1])} rpm`}>
      <defs>
        <linearGradient id="trace-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: PALETTE_VAR.sea }} stopOpacity="0.28" />
          <stop offset="1" style={{ stopColor: PALETTE_VAR.sea }} stopOpacity="0" />
        </linearGradient>
        <linearGradient id="trace-fade" x1="0" y1="0" x2="1" y2="0">
          {/* Luminance mask: white is "fully visible", not a palette colour. */}
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.12" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
        <mask id="trace-mask">
          <rect x="0" y="-20" width={W} height={H + 40} fill="url(#trace-fade)" />
        </mask>
      </defs>

      {[
        // The two limits sit close together, so their labels go on opposite ends.
        { y: tripY, label: `Overspeed trip ${formatNumber(featuredRun.tripRpm)} rpm`, end: false },
        { y: ratedY, label: `Rated ${formatNumber(featuredRun.ratedRpm)} rpm`, end: true },
      ].map((r) => (
        <g key={r.label}>
          <line x1={0} x2={W} y1={r.y} y2={r.y} className="stroke-mist/35" strokeDasharray="3 5" />
          <text x={r.end ? W - 14 : 2} y={r.y - 4} textAnchor={r.end ? "end" : "start"} fontSize={10} className="fill-mist" style={{ fontVariantNumeric: "tabular-nums" }}>
            {r.label}
          </text>
        </g>
      ))}

      <g mask="url(#trace-mask)">
        <motion.g
          key={tick}
          initial={reduce ? false : { x: step }}
          animate={{ x: 0 }}
          transition={{ duration: TICK_MS / 1000, ease: "linear" }}
        >
          <path d={area} fill="url(#trace-fill)" />
          <path d={line} fill="none" className="stroke-sea" strokeWidth={2} strokeLinejoin="round" />
        </motion.g>
      </g>
      <motion.circle
        cx={W}
        r={4}
        className="fill-foam stroke-sea"
        strokeWidth={3}
        initial={false}
        animate={{ cy: last }}
        transition={reduce ? { duration: 0 } : { duration: TICK_MS / 1000, ease: "easeInOut" }}
      />
    </svg>
  );
}

/** Big live readout of the engine on test bench TB-01 during the featured run-in. */
export function RunInReadout({ compact = false }: { compact?: boolean }) {
  const { trace, stageLabel, machines } = useYard();
  const rpm = trace[trace.length - 1];
  const ofTrip = Math.min(100, (rpm / featuredRun.tripRpm) * 100);
  const ofRated = (rpm / featuredRun.ratedRpm) * 100;
  const peak = Math.max(...trace);
  const readings = runReadings(rpm);
  const exhaust = machines.find((m) => m.id === featuredRun.machineId)?.secondary?.value ?? readings.exhaust;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-mist">
        <span className="inline-flex items-center gap-2 text-sea">
          <span className="live-dot inline-block size-1.5 rounded-full bg-ok" aria-hidden />
          {stageLabel}
        </span>
      </div>

      <p className={cn("mt-3 font-medium leading-none tracking-tight text-foam", compact ? "text-5xl" : "text-6xl sm:text-7xl")}>
        <AnimatedNumber value={rpm} decimals={0} />
        <span className="ml-2 text-2xl text-mist">rpm</span>
      </p>
      <p className="mt-2 text-sm text-mist">
        {featuredRun.engine} of {featuredRun.vessel} after overhaul, on test bench {featuredRun.machineId}
      </p>

      <div className="relative mt-5 h-2 rounded-full bg-white/[0.06]" role="meter" aria-valuemin={0} aria-valuemax={featuredRun.tripRpm} aria-valuenow={Math.round(rpm)} aria-label="Engine speed against the overspeed trip">
        <div
          className="h-full origin-left rounded-full bg-gradient-to-r from-sea/40 to-sea transition-transform duration-1000 ease-out motion-reduce:transition-none"
          style={{ transform: `scaleX(${ofTrip / 100})` }}
        />
        <span className="absolute -top-1 h-4 w-px bg-foam/60" style={{ left: `${(featuredRun.ratedRpm / featuredRun.tripRpm) * 100}%` }} aria-hidden />
      </div>
      <div className="mt-2 flex justify-between text-xs text-mist">
        <span>
          <AnimatedNumber value={ofRated} decimals={0} />% of rated speed
        </span>
        <span className="tabular-nums">Rated {formatNumber(featuredRun.ratedRpm)}, trip {formatNumber(featuredRun.tripRpm)} rpm</span>
      </div>

      {!compact ? (
        <>
          <RunInTrace className="mt-6" />
          <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-white/[0.06] pt-4 text-sm">
            <div>
              <dt className="text-xs text-mist">Exhaust gas</dt>
              <dd className="mt-0.5 tabular-nums text-foam">{formatNumber(exhaust)} °C</dd>
            </div>
            <div>
              <dt className="text-xs text-mist">Lube oil</dt>
              <dd className="mt-0.5 tabular-nums text-foam">{formatNumber(readings.lubeOil, 1)} bar</dd>
            </div>
            <div>
              <dt className="text-xs text-mist">Peak in view</dt>
              <dd className="mt-0.5 tabular-nums text-foam">{formatNumber(peak)} rpm</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs text-mist">
            Alarms at {formatNumber(featuredRun.exhaustAlarmC)} °C exhaust gas and {formatNumber(featuredRun.lubeOilLowBar, 1)} bar lube oil.
          </p>
        </>
      ) : null}
    </div>
  );
}
