import { cn } from "@/lib/utils"

/**
 * Bathymetric contour artwork for the navy chart panels (login, dashboard).
 *
 * Each shoal is a family of closed depth lines: concentric rings whose radius
 * wobbles with a few low-frequency sines, so they read as hand-surveyed rather
 * than geometric. Everything is computed deterministically at module load, so
 * server and client render identical paths. Purely decorative.
 */

interface Shoal {
  cx: number
  cy: number
  /** Radius of the innermost ring. */
  r0: number
  /** Growth per ring. */
  step: number
  rings: number
  /** Phase seed so neighbouring shoals don't share a silhouette. */
  seed: number
  /** Horizontal stretch: coastal shoals run long. */
  sx: number
}

const SHOALS: Shoal[] = [
  { cx: 640, cy: 150, r0: 22, step: 26, rings: 9, seed: 1.3, sx: 1.45 },
  { cx: 300, cy: 380, r0: 14, step: 22, rings: 6, seed: 4.1, sx: 1.25 },
  { cx: 880, cy: 420, r0: 18, step: 24, rings: 5, seed: 2.7, sx: 1.1 },
]

const POINTS = 120

function ringPath({ cx, cy, r0, step, seed, sx }: Shoal, ring: number): string {
  const r = r0 + ring * step
  // Outer rings smooth out, as real depth lines do away from a shoal.
  const roughness = 0.16 / (1 + ring * 0.18)
  let d = ""
  for (let i = 0; i <= POINTS; i++) {
    const t = (i / POINTS) * Math.PI * 2
    const wobble =
      1 +
      roughness *
        (Math.sin(2 * t + seed) +
          0.6 * Math.sin(3 * t + seed * 1.7 + ring * 0.25) +
          0.35 * Math.sin(5 * t + seed * 2.3 - ring * 0.4))
    const x = cx + Math.cos(t) * r * wobble * sx
    const y = cy + Math.sin(t) * r * wobble
    d += `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`
  }
  return `${d}Z`
}

const CONTOURS = SHOALS.flatMap((shoal) =>
  Array.from({ length: shoal.rings }, (_, ring) => ({
    d: ringPath(shoal, ring),
    // Shallow (inner) lines are drawn heavier, as on a printed chart.
    opacity: 0.34 - (ring / shoal.rings) * 0.24,
    // Every third ring is an index contour.
    width: ring % 3 === 2 ? 1.3 : 0.75,
  }))
)

/** Spot depths, in metres, scattered between the shoals. */
const SOUNDINGS: { x: number; y: number; depth: string }[] = [
  { x: 470, y: 150, depth: "18" },
  { x: 520, y: 260, depth: "24" },
  { x: 780, y: 300, depth: "31" },
  { x: 410, y: 210, depth: "21" },
  { x: 900, y: 120, depth: "12" },
  { x: 700, y: 360, depth: "27" },
  { x: 560, y: 410, depth: "35" },
  { x: 960, y: 260, depth: "16" },
]

/**
 * Where the artwork fades out so copy laid over it stays legible:
 * "left" clears the left edge (dashboard panel), "bottom-left" clears the
 * lower-left corner (sign-in panel), "none" draws it everywhere.
 */
const FADES = {
  none: undefined,
  left: "linear-gradient(to right, transparent 0%, black 55%)",
  "bottom-left": "linear-gradient(to top right, transparent 30%, black 75%)",
} as const

export function ChartContours({
  className,
  fade = "none",
}: {
  className?: string
  fade?: keyof typeof FADES
}) {
  const mask = FADES[fade]
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1000 500"
      preserveAspectRatio="xMaxYMid slice"
      className={cn("pointer-events-none text-white", className)}
      style={mask ? { maskImage: mask, WebkitMaskImage: mask } : undefined}
      fill="none"
    >
      <g className="contour-drift">
        {CONTOURS.map((c, i) => (
          <path
            key={i}
            d={c.d}
            stroke="currentColor"
            strokeOpacity={c.opacity}
            strokeWidth={c.width}
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {SOUNDINGS.map((s) => (
          <text
            key={`${s.x}-${s.y}`}
            x={s.x}
            y={s.y}
            fill="currentColor"
            fillOpacity={0.32}
            fontSize={13}
            fontStyle="italic"
          >
            {s.depth}
          </text>
        ))}
      </g>
    </svg>
  )
}
