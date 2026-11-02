"use client";

import { CloudLightning, ShieldCheck, Thermometer, Waves, Wind, type LucideIcon } from "lucide-react";
import { safety, weather } from "@/content/yard-data";
import { cn } from "@/lib/utils";
import { formatNumber } from "./status";
import { sgHourOfDay, useEpochSeconds } from "./yard-provider";

const { tide } = weather;
const mid = (tide.highM + tide.lowM) / 2;
const amp = (tide.highM - tide.lowM) / 2;
const tideAt = (h: number) => mid + amp * Math.cos((2 * Math.PI * (h - tide.highAt)) / tide.periodH);
const clockOf = (h: number) => {
  const t = ((h % 24) + 24) % 24;
  const hh = Math.floor(t);
  const mm = Math.round((t - hh) * 60);
  return `${String(hh).padStart(2, "0")}:${String(mm === 60 ? 59 : mm).padStart(2, "0")}`;
};
const lowAt = tide.highAt + tide.periodH / 2;

const TW = 240;
const TH = 56;
const tx = (h: number) => (h / 24) * TW;
const ty = (m: number) => TH - 6 - ((m - tide.lowM) / (tide.highM - tide.lowM)) * (TH - 16);
const tidePath = Array.from({ length: 49 }, (_, i) => {
  const h = i / 2;
  return `${i ? "L" : "M"}${tx(h).toFixed(1)},${ty(tideAt(h)).toFixed(1)}`;
}).join(" ");

function TideChart() {
  const now = useEpochSeconds();
  const hour = now === null ? null : sgHourOfDay(now);
  return (
    <svg viewBox={`0 0 ${TW} ${TH}`} className="h-14 w-full overflow-visible" role="img" aria-label={`Tide today: high ${tide.highM} m at ${clockOf(tide.highAt)}, low ${tide.lowM} m at ${clockOf(lowAt)}`}>
      <path d={`${tidePath} L${TW},${TH} L0,${TH} Z`} className="fill-sea/12" />
      <path d={tidePath} fill="none" className="stroke-sea" strokeWidth={1.5} />
      <text x={tx(tide.highAt)} y={ty(tide.highM) - 4} textAnchor="middle" fontSize={10} className="fill-foam">
        High {clockOf(tide.highAt)}
      </text>
      <text x={tx(lowAt)} y={ty(tide.lowM) - 5} textAnchor="middle" fontSize={10} className="fill-mist">
        Low {clockOf(lowAt)}
      </text>
      {hour !== null ? (
        <g>
          <line x1={tx(hour)} x2={tx(hour)} y1={4} y2={TH} className="stroke-foam/50" strokeDasharray="2 3" />
          <circle cx={tx(hour)} cy={ty(tideAt(hour))} r={3.5} className="fill-foam" />
        </g>
      ) : null}
    </svg>
  );
}

function Reading({ icon: Icon, label, value, detail, tone }: { icon: LucideIcon; label: string; value: string; detail: string; tone?: string }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className={cn("mt-0.5 size-4 shrink-0 text-sea", tone)} aria-hidden />
      <div className="min-w-0">
        <p className="text-xs text-mist">{label}</p>
        <p className="text-lg font-medium leading-tight tabular-nums text-foam">{value}</p>
        <p className="text-xs text-mist">{detail}</p>
      </div>
    </div>
  );
}

/** Weather, tide, lightning risk and safety for Tuas, as one instrument strip. */
export function ConditionsStrip() {
  const now = useEpochSeconds();
  const height = now === null ? null : tideAt(sgHourOfDay(now));
  return (
    <section
      aria-label="Conditions at the yard"
      className="grid grid-cols-2 gap-x-6 gap-y-5 rounded-[1.75rem] border border-white/[0.08] bg-abyss-deep/50 p-5 backdrop-blur-md sm:p-6 lg:grid-cols-[repeat(4,minmax(0,1fr))_minmax(0,1.6fr)]"
    >
      <Reading icon={Thermometer} label={weather.place} value={`${weather.tempC}°C`} detail={`Feels ${weather.feelsC}°C, humidity ${weather.humidity}%`} />
      <Reading icon={Wind} label="Wind" value={`${weather.wind.dir} ${weather.wind.knots} kn`} detail={`Gusts ${weather.wind.gust} kn, sea ${weather.sea.toLowerCase()}`} />
      <Reading icon={CloudLightning} label="Lightning risk" value={weather.lightning} detail={`Visibility ${weather.visibilityKm} km, lifts allowed`} />
      <Reading
        icon={ShieldCheck}
        label="Without lost-time incident"
        value={`${formatNumber(safety.daysWithoutLti)} days`}
        detail={`${safety.permitsOpen} permits to work open`}
        tone="text-ok"
      />
      <div className="col-span-2 lg:col-span-1">
        <div className="flex items-baseline justify-between gap-3">
          <p className="flex items-center gap-2 text-xs text-mist">
            <Waves className="size-4 text-sea" aria-hidden />
            Tide at Tuas
          </p>
          <p className="text-xs tabular-nums text-foam">{height === null ? " " : `${formatNumber(height, 1)} m now`}</p>
        </div>
        <TideChart />
      </div>
    </section>
  );
}
