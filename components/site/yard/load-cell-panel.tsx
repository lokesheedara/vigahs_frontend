"use client";

import { motion, useReducedMotion } from "framer-motion";
import { featuredTest } from "@/content/yard-data";
import { cn } from "@/lib/utils";
import { PALETTE_VAR } from "../palette-colors";
import { AnimatedNumber } from "./animated-number";
import { formatNumber } from "./status";
import { TICK_MS, useYard } from "./yard-provider";

const W = 360;
const H = 132;
const Y_MAX = 1450;

const yOf = (v: number) => H - (v / Y_MAX) * (H - 8) - 2;

/**
 * Trace of the load cell, drawn as it arrives: each new point slides in from
 * the right over one tick, and the leading dot eases to the new reading.
 */
export function LoadTrace({ className }: { className?: string }) {
  const { trace, tick } = useYard();
  const reduce = useReducedMotion();
  const step = W / (trace.length - 2);
  const coords = trace.map((v, i) => [i * step - step, yOf(v)] as const);
  const line = coords.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `${line} L${coords[coords.length - 1][0].toFixed(1)},${H} L${coords[0][0].toFixed(1)},${H} Z`;
  const last = coords[coords.length - 1][1];
  const swlY = yOf(featuredTest.swl);
  const proofY = yOf(featuredTest.proof);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={cn("h-auto w-full overflow-visible", className)} role="img" aria-label={`Load trace for the last ${trace.length} readings, now ${formatNumber(trace[trace.length - 1], 1)} tonnes`}>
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
        { y: proofY, label: `Proof ${formatNumber(featuredTest.proof)} t` },
        { y: swlY, label: `SWL ${formatNumber(featuredTest.swl)} t` },
      ].map((r) => (
        <g key={r.label}>
          <line x1={0} x2={W} y1={r.y} y2={r.y} className="stroke-mist/35" strokeDasharray="3 5" />
          <text x={2} y={r.y - 5} fontSize={10} className="fill-mist" style={{ fontVariantNumeric: "tabular-nums" }}>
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

/** Big live readout of the 1,500 t load cell during the featured proof test. */
export function LoadCellReadout({ compact = false }: { compact?: boolean }) {
  const { trace, stageLabel } = useYard();
  const load = trace[trace.length - 1];
  const ofProof = Math.min(100, (load / featuredTest.proof) * 100);
  const peak = Math.max(...trace);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-mist">
        <span className="inline-flex items-center gap-2 text-sea">
          <span className="live-dot inline-block size-1.5 rounded-full bg-ok" aria-hidden />
          {stageLabel}
        </span>
      </div>

      <p className={cn("mt-3 font-medium leading-none tracking-tight text-foam", compact ? "text-5xl" : "text-6xl sm:text-7xl")}>
        <AnimatedNumber value={load} decimals={1} />
        <span className="ml-2 text-2xl text-mist">t</span>
      </p>
      <p className="mt-2 text-sm text-mist">
        {featuredTest.item} for {featuredTest.vessel}, on load cell {featuredTest.machineId}
      </p>

      <div className="relative mt-5 h-2 rounded-full bg-white/[0.06]" role="meter" aria-valuemin={0} aria-valuemax={featuredTest.proof} aria-valuenow={Math.round(load)} aria-label="Load as a share of proof load">
        <div
          className="h-full origin-left rounded-full bg-gradient-to-r from-sea/40 to-sea transition-transform duration-1000 ease-out motion-reduce:transition-none"
          style={{ transform: `scaleX(${ofProof / 100})` }}
        />
        <span className="absolute -top-1 h-4 w-px bg-foam/60" style={{ left: `${(featuredTest.swl / featuredTest.proof) * 100}%` }} aria-hidden />
      </div>
      <div className="mt-2 flex justify-between text-xs text-mist">
        <span>
          <AnimatedNumber value={ofProof} decimals={0} />% of proof load
        </span>
        <span className="tabular-nums">SWL {formatNumber(featuredTest.swl)} t, proof {formatNumber(featuredTest.proof)} t</span>
      </div>

      {!compact ? (
        <>
          <LoadTrace className="mt-6" />
          <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-white/[0.06] pt-4 text-sm">
            <div>
              <dt className="text-xs text-mist">Peak in view</dt>
              <dd className="mt-0.5 tabular-nums text-foam">{formatNumber(peak, 1)} t</dd>
            </div>
            <div>
              <dt className="text-xs text-mist">Cell capacity</dt>
              <dd className="mt-0.5 tabular-nums text-foam">{formatNumber(featuredTest.capacity)} t</dd>
            </div>
            <div>
              <dt className="text-xs text-mist">Headroom</dt>
              <dd className="mt-0.5 tabular-nums text-foam">{formatNumber(featuredTest.capacity - load, 1)} t</dd>
            </div>
          </dl>
        </>
      ) : null}
    </div>
  );
}
