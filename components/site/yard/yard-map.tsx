"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { MousePointerClick } from "lucide-react";
import { YARD_SIZE, type Machine } from "@/content/yard-data";
import { cn } from "@/lib/utils";
import {
  VIEW,
  bayHeight,
  bayShapes,
  benchEngine,
  bollards,
  craneCarrier,
  drums,
  ground,
  groundEllipse,
  laydown,
  project,
  propLines,
  sea,
  toPercent,
  vesselShapes,
  type Face,
  type Line,
} from "./iso";
import { PALETTE_VAR, mix } from "../palette-colors";
import { MachineCard } from "./machine-card";
import { formatNumber, statusMeta } from "./status";
import { useYard } from "./yard-provider";

const SEA_Z = -0.22;

const GRID_LINE = mix(PALETTE_VAR.mist, 6);
const GROUND_EDGE = mix(PALETTE_VAR.sea, 25);
/* Sea surface fades from a sea-tinted deep to the darkest panel colour; drums are lit from the top. */
const SEA_SHALLOW = mix(PALETTE_VAR.sea, 20, PALETTE_VAR.abyss);
const DRUM_HIGHLIGHT = mix(PALETTE_VAR.steel, 45, PALETTE_VAR.foam);
const DRUM_BODY = mix(PALETTE_VAR.steel, 70, PALETTE_VAR.abyss);

const mapStyles = `
@keyframes yard-ring { from { transform: scale(0.35); opacity: .95 } to { transform: scale(1.7); opacity: 0 } }
.yard-ring { transform-box: fill-box; transform-origin: center; animation: yard-ring 2.4s ease-out infinite; }
@keyframes yard-wave { to { stroke-dashoffset: -160 } }
.yard-wave { animation: yard-wave 14s linear infinite; }
@media (prefers-reduced-motion: reduce) { .yard-ring, .yard-wave { animation: none; } }
`;

function Faces({ faces, stroke = "rgb(255 255 255 / 0.06)" }: { faces: Face[]; stroke?: string }) {
  return (
    <>
      {faces.map((f, i) => (
        <polygon key={i} points={f.points} fill={f.fill} style={{ stroke: f.kind === "top" ? stroke : "rgb(0 0 0 / 0.15)" }} strokeWidth={1} strokeLinejoin="round" />
      ))}
    </>
  );
}

function Lines({ lines }: { lines: Line[] }) {
  return (
    <>
      {lines.map((l, i) => (
        <line key={i} x1={l.a[0]} y1={l.a[1]} x2={l.b[0]} y2={l.b[1]} style={{ stroke: l.color }} strokeWidth={l.width} strokeLinecap="round" />
      ))}
    </>
  );
}

/** Static parts of the yard: sea, ground, bays, props and vessels. */
function Scene({ selectedBay, compact }: { selectedBay: string | null; compact: boolean }) {
  const gridLines: Line[] = [];
  for (let i = 1; i < YARD_SIZE.w; i++) gridLines.push({ a: project(i, 0), b: project(i, YARD_SIZE.d), width: 1, color: GRID_LINE });
  for (let j = 1; j < YARD_SIZE.d; j++) gridLines.push({ a: project(0, j), b: project(YARD_SIZE.w, j), width: 1, color: GRID_LINE });
  const waves = [7.9, 8.7, 9.5, 10.3, 11.0].map((y, i) => ({ a: project(-0.2, y, SEA_Z), b: project(YARD_SIZE.w + 0.2, y, SEA_Z), i }));

  return (
    <>
      <defs>
        <linearGradient id="yard-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: SEA_SHALLOW }} />
          <stop offset="1" style={{ stopColor: PALETTE_VAR.abyssDeep }} />
        </linearGradient>
        <radialGradient id="yard-drum" cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" style={{ stopColor: DRUM_HIGHLIGHT }} />
          <stop offset="1" style={{ stopColor: DRUM_BODY }} />
        </radialGradient>
      </defs>

      <polygon points={sea} fill="url(#yard-sea)" />
      {waves.map((w) => (
        <line
          key={w.i}
          x1={w.a[0]}
          y1={w.a[1]}
          x2={w.b[0]}
          y2={w.b[1]}
          strokeOpacity={0.18 - w.i * 0.025}
          strokeWidth={1.2}
          strokeDasharray={`${10 + w.i * 4} ${22 + w.i * 6}`}
          className="yard-wave stroke-sea"
        />
      ))}

      <Faces faces={ground} stroke={GROUND_EDGE} />
      <Lines lines={gridLines} />

      {bayShapes.map(({ bay, faces, label }) => {
        const active = bay.id === selectedBay;
        const top = faces[faces.length - 1];
        return (
          <g key={bay.id}>
            <Faces faces={faces} />
            {active ? (
              <polygon points={top.points} className="fill-sea/16 stroke-sea" strokeWidth={1.5} strokeLinejoin="round" />
            ) : null}
            {!compact ? (
              <text
                transform={label.transform}
                fontSize={10.5}
                fillOpacity={active ? 0.95 : 0.6}
                className={cn("max-sm:hidden", active ? "fill-foam" : "fill-mist")}
                style={{ fontFamily: "var(--font-body)", fontWeight: 500 }}
              >
                {bay.name}
              </text>
            ) : null}
          </g>
        );
      })}

      {bollards.map((b, i) => (
        <Faces key={i} faces={b} />
      ))}

      <Faces faces={benchEngine} />
      {laydown.map((f, i) => (
        <Faces key={i} faces={f} />
      ))}
      {drums.map((b, i) => {
        const [cx, cy] = project(b.x, b.y, 0.14);
        const [, top] = project(b.x, b.y, 0.14 + b.r * 2.4);
        const e = groundEllipse(b.r);
        return (
          <g key={i}>
            <ellipse cx={cx} cy={cy} rx={e.rx * 1.15} ry={e.ry * 1.15} fill="rgb(0 0 0 / 0.35)" />
            <rect x={cx - e.rx} y={top} width={e.rx * 2} height={cy - top} style={{ fill: DRUM_BODY }} />
            <ellipse cx={cx} cy={cy} rx={e.rx} ry={e.ry} style={{ fill: DRUM_BODY }} />
            <ellipse cx={cx} cy={top} rx={e.rx} ry={e.ry} fill="url(#yard-drum)" />
          </g>
        );
      })}

      <Faces faces={craneCarrier} />
      <Lines lines={propLines} />

      {vesselShapes.map(({ vessel, faces, lines, label }) => (
        <g key={vessel.id}>
          <Faces faces={faces} stroke="rgb(255 255 255 / 0.12)" />
          <Lines lines={lines} />
          {!compact ? (
            <text
              transform={label}
              fontSize={11}
              fillOpacity={0.55}
              className="fill-foam max-sm:hidden"
              style={{ fontFamily: "var(--font-body)", fontWeight: 500 }}
            >
              {vessel.name}
            </text>
          ) : null}
        </g>
      ))}
    </>
  );
}

function Marker({ machine, compact }: { machine: Machine; compact: boolean }) {
  const { selectedId, select, isVisible } = useYard();
  const meta = statusMeta[machine.status];
  const Icon = meta.icon;
  const visible = isVisible(machine);
  const selected = selectedId === machine.id && visible;
  const pos = toPercent(machine.pos.x, machine.pos.y, bayHeight(machine.bayId));
  const reading = `${formatNumber(machine.metric.value, machine.metric.decimals)} ${machine.metric.unit}`;

  return (
    <li className="absolute" style={{ left: `${pos.left}%`, top: `${pos.top}%`, zIndex: selected ? 30 : Math.round(pos.top) }}>
      <button
        type="button"
        disabled={!visible}
        aria-pressed={selected}
        aria-label={`${machine.name}, ${meta.label}, ${machine.metric.label} ${reading}`}
        onPointerEnter={() => visible && select(machine.id)}
        onFocus={() => select(machine.id)}
        onClick={() => select(machine.id)}
        className={cn(
          "group absolute bottom-0 left-0 flex -translate-x-1/2 flex-col items-center outline-none transition-opacity duration-300",
          visible ? "cursor-pointer" : "pointer-events-none opacity-15"
        )}
      >
        <span
          className={cn(
            "pointer-events-none absolute bottom-full mb-1.5 whitespace-nowrap rounded-full border border-white/10 bg-abyss-deep/85 px-2.5 py-1 text-[11px] font-medium text-foam backdrop-blur-md transition-all duration-200",
            selected ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0 group-hover:translate-y-0 group-hover:opacity-100",
            compact && "max-sm:hidden"
          )}
        >
          {machine.id} <span className="tabular-nums text-mist">{reading}</span>
        </span>
        <span
          className={cn(
            "relative grid place-items-center rounded-full ring-2 ring-abyss-deep/70 transition-transform duration-300",
            compact ? "size-4 sm:size-5" : "size-5 sm:size-7",
            selected ? "scale-125" : "group-hover:scale-110",
            "group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-foam"
          )}
          style={{
            background: meta.color,
            boxShadow: `0 0 0 ${selected ? 6 : 3}px ${mix(meta.color, 20)}, 0 0 22px 4px ${mix(meta.color, selected ? 67 : 40)}`,
          }}
        >
          {machine.status === "alarm" || machine.status === "testing" ? (
            <span className="absolute inset-0 rounded-full motion-safe:animate-ping" style={{ background: mix(meta.color, 33) }} aria-hidden />
          ) : null}
          <Icon className={cn("relative text-abyss-deep", compact ? "size-2.5 sm:size-3" : "size-3 sm:size-3.5")} strokeWidth={2.5} aria-hidden />
        </span>
        <span
          aria-hidden
          className={cn("w-px", compact ? "h-3 sm:h-5" : "h-4 sm:h-8")}
          style={{ background: `linear-gradient(${meta.color}, transparent)` }}
        />
      </button>
    </li>
  );
}

interface YardMapProps {
  /** Compact: no inspector or ground labels (for the home preview). */
  compact?: boolean;
  className?: string;
}

/**
 * Isometric map of the yard at 52 Tuas Crescent. Equipment markers glow in
 * their status colour; hovering or focusing one selects it and shows its live
 * card. The plane tilts slightly towards the pointer.
 */
export function YardMap({ compact = false, className }: YardMapProps) {
  const { machines, selectedId, isVisible } = useYard();
  const reduce = useReducedMotion();
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 60, damping: 18 });
  const sy = useSpring(py, { stiffness: 60, damping: 18 });
  const rotateY = useTransform(sx, (v) => v * 7);
  const rotateX = useTransform(sy, (v) => 4 - v * 6);

  const selected = machines.find((m) => m.id === selectedId && isVisible(m)) ?? null;
  const ring = selected
    ? (() => {
        const [cx, cy] = project(selected.pos.x, selected.pos.y, bayHeight(selected.bayId));
        return { cx, cy, color: statusMeta[selected.status].color };
      })()
    : null;
  const alarms = machines.filter((m) => m.status === "alarm" && isVisible(m));

  return (
    <div className={cn("relative", className)}>
      <style>{mapStyles}</style>
      <div
        className="relative [perspective:1400px]"
        onPointerMove={(e) => {
          if (reduce || e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          px.set((e.clientX - r.left) / r.width - 0.5);
          py.set((e.clientY - r.top) / r.height - 0.5);
        }}
        onPointerLeave={() => {
          px.set(0);
          py.set(0);
        }}
      >
        <motion.div style={{ rotateX, rotateY }} className="relative will-change-transform">
          <div className="relative w-full" style={{ aspectRatio: `${VIEW.w} / ${VIEW.h}` }}>
            <svg viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} className="absolute inset-0 size-full overflow-visible" aria-hidden>
              <Scene selectedBay={selected?.bayId ?? null} compact={compact} />
              {alarms.map((m) => {
                const [cx, cy] = project(m.pos.x, m.pos.y, bayHeight(m.bayId));
                const e = groundEllipse(0.7);
                return <ellipse key={m.id} cx={cx} cy={cy} rx={e.rx} ry={e.ry} fill="none" strokeWidth={2} className="yard-ring stroke-alarm" />;
              })}
              {ring ? (
                <ellipse
                  key={selected?.id}
                  cx={ring.cx}
                  cy={ring.cy}
                  {...groundEllipse(0.55)}
                  style={{ fill: mix(ring.color, 13), stroke: ring.color }}
                  strokeWidth={1.5}
                />
              ) : null}
            </svg>
            <ul aria-label="Equipment on the yard map" className="absolute inset-0">
              {machines.map((m) => (
                <Marker key={m.id} machine={m} compact={compact} />
              ))}
            </ul>
          </div>
        </motion.div>
      </div>

      {!compact ? (
        <div className="mt-4">
          {selected ? (
            <MachineCard machine={selected} />
          ) : (
            <p className="flex items-center gap-2 rounded-2xl border border-white/[0.08] bg-abyss-deep/60 p-4 text-sm text-mist">
              <MousePointerClick className="size-4 shrink-0 text-sea" aria-hidden />
              Point at or tab to a marker to see its live readings.
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}
