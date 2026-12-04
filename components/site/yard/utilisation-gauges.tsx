"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { MachineType } from "@/content/yard-data";
import { AnimatedNumber } from "./animated-number";
import { useYard } from "./yard-provider";

const R = 40;
const polar = (deg: number) => {
  const a = (deg * Math.PI) / 180;
  return `${(50 + R * Math.cos(a)).toFixed(2)} ${(50 + R * Math.sin(a)).toFixed(2)}`;
};
/** A 270° arc opening at the bottom. */
const ARC = `M ${polar(135)} A ${R} ${R} 0 1 1 ${polar(45)}`;

export function RadialGauge({ value, label, detail }: { value: number; label: string; detail: string }) {
  const reduce = useReducedMotion();
  return (
    <figure className="flex flex-col items-center text-center">
      <div className="relative w-full max-w-[8.5rem]">
        <svg viewBox="0 0 100 100" className="block w-full" aria-hidden>
          <path d={ARC} fill="none" stroke="rgb(255 255 255 / 0.07)" strokeWidth={7} strokeLinecap="round" />
          <motion.path
            d={ARC}
            fill="none"
            className="stroke-sea"
            strokeWidth={7}
            strokeLinecap="round"
            initial={false}
            animate={{ pathLength: Math.max(0.001, value / 100) }}
            transition={reduce ? { duration: 0 } : { duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            style={{ filter: "drop-shadow(0 0 6px color-mix(in oklab, var(--p-sea) 45%, transparent))" }}
          />
        </svg>
        <p className="absolute inset-0 grid place-items-center pt-1 text-2xl font-medium text-foam">
          <span>
            <AnimatedNumber value={value} />
            <span className="text-sm text-mist">%</span>
          </span>
        </p>
      </div>
      <figcaption className="-mt-3">
        <span className="block text-sm font-medium text-foam">{label}</span>
        <span className="block text-xs text-mist">{detail}</span>
      </figcaption>
    </figure>
  );
}

const groups: { label: string; types: MachineType[] }[] = [
  { label: "Engines", types: ["test-bench", "injector-stand", "valve-grinder"] },
  { label: "Turbo and auxiliaries", types: ["balancing-machine", "pump-rig", "cleaning-tank"] },
  { label: "Machining", types: ["lathe", "boring-machine", "press"] },
  { label: "Handling and plant", types: ["crane", "forklift", "van", "compressor"] },
];

/** Average utilisation per service area, as four radial gauges. */
export function UtilisationGauges() {
  const { machines } = useYard();
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-6">
      {groups.map((g) => {
        const list = machines.filter((m) => g.types.includes(m.type));
        const avg = list.reduce((s, m) => s + m.utilisation, 0) / Math.max(1, list.length);
        const busy = list.filter((m) => m.status === "running" || m.status === "testing").length;
        return <RadialGauge key={g.label} value={avg} label={g.label} detail={`${busy} of ${list.length} working`} />;
      })}
    </div>
  );
}
