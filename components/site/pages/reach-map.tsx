"use client";

import { useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface Place {
  name: string;
  lon: number;
  lat: number;
  /** Label placement relative to the dot. */
  label: "left" | "right" | "above" | "below";
}

// Representative city coordinates; the map is a stylised diagram, not a survey.
const PLACES: Place[] = [
  { name: "Singapore", lon: 103.8, lat: 1.35, label: "right" },
  { name: "Malaysia", lon: 101.7, lat: 3.1, label: "left" },
  { name: "Indonesia", lon: 106.8, lat: -6.2, label: "left" },
  { name: "India", lon: 72.9, lat: 19.1, label: "below" },
  { name: "Thailand", lon: 100.5, lat: 13.75, label: "left" },
  { name: "Myanmar", lon: 96.2, lat: 16.8, label: "left" },
  { name: "Bangladesh", lon: 90.4, lat: 23.8, label: "above" },
  { name: "UAE", lon: 55.3, lat: 25.2, label: "right" },
];

const W = 1000;
const H = 610;
const LON0 = 48;
const LON1 = 116;
const LAT0 = 32;
const SCALE = W / (LON1 - LON0);

const project = (lon: number, lat: number) => ({
  x: (lon - LON0) * SCALE,
  y: (LAT0 - lat) * SCALE,
});

function arc(from: { x: number; y: number }, to: { x: number; y: number }) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  let nx = dy / len;
  let ny = -dx / len;
  if (ny > 0) {
    nx = -nx;
    ny = -ny;
  }
  const lift = len * 0.28;
  const cx = (from.x + to.x) / 2 + nx * lift;
  const cy = (from.y + to.y) / 2 + ny * lift;
  return `M${from.x.toFixed(1)} ${from.y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${to.x.toFixed(1)} ${to.y.toFixed(1)}`;
}

const labelProps = (p: Place) => {
  switch (p.label) {
    case "left":
      return { dx: -18, dy: 8, anchor: "end" as const };
    case "right":
      return { dx: 18, dy: 8, anchor: "start" as const };
    case "above":
      return { dx: 0, dy: -22, anchor: "middle" as const };
    default:
      return { dx: 0, dy: 40, anchor: "middle" as const };
  }
};

/**
 * Arcs fan out from Singapore to every country in `presence`; they draw in
 * once the diagram scrolls into view. Hover or focus a country to light its arc.
 */
export function ReachMap({ presence }: { presence: readonly string[] }) {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, margin: "-15% 0px" });
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<string | null>(null);

  const places = PLACES.filter((p) => presence.includes(p.name));
  const hub = places.find((p) => p.name === "Singapore") ?? places[0];
  const hubPt = project(hub.lon, hub.lat);
  const destinations = places.filter((p) => p !== hub);

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-14">
      <div className="blueprint-grid relative overflow-hidden rounded-[2rem] border border-white/[0.08] bg-abyss-deep/80 p-3 sm:p-6">
        <svg
          ref={ref}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={`Diagram of arcs from Singapore to ${destinations.map((d) => d.name).join(", ")}`}
          className="h-auto w-full"
        >
          {/* faint graticule */}
          <g className="stroke-steel" strokeWidth={1} opacity={0.5}>
            {Array.from({ length: 9 }, (_, i) => (
              <line key={`v${i}`} x1={(i + 1) * 100} y1={0} x2={(i + 1) * 100} y2={H} strokeDasharray="2 8" />
            ))}
            {Array.from({ length: 5 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={(i + 1) * 100} x2={W} y2={(i + 1) * 100} strokeDasharray="2 8" />
            ))}
          </g>

          <g fill="none" strokeLinecap="round">
            {destinations.map((d, i) => {
              const lit = hover === d.name;
              return (
                <motion.path
                  key={d.name}
                  d={arc(hubPt, project(d.lon, d.lat))}
                  className="stroke-sea"
                  strokeWidth={lit ? 3.5 : 2}
                  style={{ opacity: hover && !lit ? 0.25 : 1, transition: "opacity .3s, stroke-width .3s" }}
                  initial={reduce ? false : { pathLength: 0 }}
                  animate={{ pathLength: inView || reduce ? 1 : 0 }}
                  transition={{ duration: 1.4, delay: 0.15 + i * 0.18, ease: [0.22, 1, 0.36, 1] }}
                />
              );
            })}
          </g>

          {destinations.map((d, i) => {
            const pt = project(d.lon, d.lat);
            const lp = labelProps(d);
            const lit = hover === d.name;
            return (
              <g key={d.name}>
                <motion.circle
                  cx={pt.x}
                  cy={pt.y}
                  r={lit ? 9 : 6}
                  className="fill-abyss stroke-sea"
                  strokeWidth={2.5}
                  initial={reduce ? false : { opacity: 0, scale: 0.4 }}
                  animate={{ opacity: inView || reduce ? 1 : 0, scale: 1 }}
                  transition={{ duration: 0.5, delay: 0.9 + i * 0.18 }}
                  style={{ transformBox: "fill-box", transformOrigin: "center" }}
                />
                <text
                  x={pt.x + lp.dx}
                  y={pt.y + lp.dy}
                  textAnchor={lp.anchor}
                  fontSize={26}
                  className={cn("font-body", lit ? "fill-foam" : "fill-mist")}
                  style={{ transition: "fill .3s" }}
                >
                  {d.name}
                </text>
              </g>
            );
          })}

          {/* hub */}
          <g>
            {!reduce && (
              <motion.circle
                cx={hubPt.x}
                cy={hubPt.y}
                r={10}
                fill="none"
                className="stroke-bronze"
                strokeWidth={2}
                animate={{ r: [10, 34], opacity: [0.7, 0] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: "easeOut" }}
              />
            )}
            <circle cx={hubPt.x} cy={hubPt.y} r={9} className="fill-bronze" />
            <text
              x={hubPt.x + 18}
              y={hubPt.y + 36}
              textAnchor="end"
              fontSize={30}
              fontWeight={600}
              className="fill-foam font-body"
            >
              {hub.name}
            </text>
          </g>
        </svg>
        <p className="px-2 pb-1 pt-3 text-xs text-mist/80">
          Stylised diagram. Positions are approximate, not a survey.
        </p>
      </div>

      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
        {presence.map((name) => {
          const isHub = name === hub.name;
          return (
            <li key={name}>
              <button
                type="button"
                onPointerEnter={() => setHover(isHub ? null : name)}
                onPointerLeave={() => setHover(null)}
                onFocus={() => setHover(isHub ? null : name)}
                onBlur={() => setHover(null)}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl border border-white/[0.08] px-4 py-3 text-left transition-colors",
                  "hover:border-sea/50 hover:bg-hull/70 focus-visible:border-sea/70 focus-visible:outline-none",
                  hover === name && "border-sea/50 bg-hull/70"
                )}
              >
                <span className="text-foam">{name}</span>
                <span className="text-sm text-mist">{isHub ? "Home yard" : "Presence"}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
