/**
 * Isometric geometry for the yard map. World units sit on the yard plane
 * (x along the quay, y towards the sea, z up); everything here is static and
 * computed once at module load, so the SVG is identical on server and client.
 */
import { YARD_SIZE, bays, vessels, type Bay, type Vessel } from "@/content/yard-data";
import { PALETTE, hexToRgb, mixRgb, rgbCss, type RGB } from "../palette-colors";

export const TILE = 46;
const COS = Math.cos(Math.PI / 6);
const SIN = 0.5;

export type Pt = [number, number];

export function project(x: number, y: number, z = 0): Pt {
  return [(x - y) * TILE * COS, (x + y) * TILE * SIN - z * TILE];
}

const fmt = (p: Pt) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
export const pts = (list: Pt[]) => list.map(fmt).join(" ");

/** SVG transform that lays text flat on the ground plane at (x, y, z). */
export function groundText(x: number, y: number, z = 0) {
  const [sx, sy] = project(x, y, z);
  return `matrix(${COS.toFixed(4)} ${SIN} ${(-COS).toFixed(4)} ${SIN} ${sx.toFixed(1)} ${sy.toFixed(1)})`;
}

/** Iso ellipse radii for a circle of radius r (world units) on the ground. */
export function groundEllipse(r: number) {
  return { rx: r * TILE * Math.SQRT2 * COS, ry: r * TILE * Math.SQRT2 * SIN };
}

/* -------------------------------------------------------------------------- */
/* Prisms                                                                      */
/* -------------------------------------------------------------------------- */

export interface Face {
  points: string;
  fill: string;
  stroke?: string;
  kind: "top" | "side";
}

const shade = ([r, g, b]: RGB, k: number) =>
  `rgb(${Math.round(r * k)} ${Math.round(g * k)} ${Math.round(b * k)})`;

/**
 * Extrudes a footprint (world x/y) from z0 to z1 and returns the faces a
 * viewer at +x +y can see, back to front, shaded by orientation.
 */
export function prism(footprint: Pt[], z0: number, z1: number, base: RGB, topK = 1): Face[] {
  const n = footprint.length;
  const cx = footprint.reduce((s, p) => s + p[0], 0) / n;
  const cy = footprint.reduce((s, p) => s + p[1], 0) / n;
  const sides: { key: number; face: Face }[] = [];
  for (let i = 0; i < n; i++) {
    const a = footprint[i];
    const b = footprint[(i + 1) % n];
    let nx = b[1] - a[1];
    let ny = -(b[0] - a[0]);
    const mx = (a[0] + b[0]) / 2 - cx;
    const my = (a[1] + b[1]) / 2 - cy;
    if (nx * mx + ny * my < 0) {
      nx = -nx;
      ny = -ny;
    }
    const len = Math.hypot(nx, ny) || 1;
    nx /= len;
    ny /= len;
    if (nx + ny <= 0.001) continue;
    const k = 0.42 + 0.3 * Math.max(0, ny) + 0.12 * Math.max(0, nx);
    sides.push({
      key: (a[0] + b[0] + a[1] + b[1]) / 2,
      face: {
        kind: "side",
        points: pts([project(a[0], a[1], z0), project(b[0], b[1], z0), project(b[0], b[1], z1), project(a[0], a[1], z1)]),
        fill: shade(base, k),
      },
    });
  }
  sides.sort((p, q) => p.key - q.key);
  return [
    ...sides.map((s) => s.face),
    { kind: "top", points: pts(footprint.map((p) => project(p[0], p[1], z1))), fill: shade(base, topK) },
  ];
}

export const rect = (x: number, y: number, w: number, d: number): Pt[] => [
  [x, y],
  [x + w, y],
  [x + w, y + d],
  [x, y + d],
];

/* -------------------------------------------------------------------------- */
/* Static scene                                                                */
/* -------------------------------------------------------------------------- */

const SEA_Z = -0.22;
const { hull, hullRaised, steel, foam, mist, abyssDeep, bronze, bronzeDeep } = PALETTE;
const GROUND = mixRgb(hull, hullRaised, 0.6);
const BUILDING = mixRgb(hullRaised, steel, 0.75);
const PAD = mixRgb(hullRaised, steel, 0.2);
const QUAY = hexToRgb(steel);
const HULL = mixRgb(hull, hullRaised, 0.35);
const DECK = mixRgb(steel, mist, 0.1);
const HOUSE = mixRgb(mist, foam, 0.62);
const BOLLARD = mixRgb(mist, abyssDeep, 0.15);
const CRANE_CARRIER = mixRgb(mist, abyssDeep, 0.55);
const RIG_LEG = hexToRgb(mist);
const CRATE = mixRgb(bronzeDeep, steel, 0.35);
const PALLET = mixRgb(bronze, abyssDeep, 0.55);
const STAND = mixRgb(steel, abyssDeep, 0.3);
const CASTING = mixRgb(steel, mist, 0.35);

/* Prop lines: steel work in three tints, rope, and the accent colours. */
const FRAME = rgbCss(mixRgb(steel, mist, 0.55));
const FRAME_LIGHT = rgbCss(mixRgb(steel, mist, 0.85));
const ROPE = rgbCss(mixRgb(mist, foam, 0.4));
const { bronze: BOOM, sea: ROLLER } = PALETTE;

export const ground = prism(rect(0, 0, YARD_SIZE.w, YARD_SIZE.d), -0.7, 0, GROUND);
export const sea = pts([
  project(-0.4, YARD_SIZE.d, SEA_Z),
  project(YARD_SIZE.w + 0.4, YARD_SIZE.d, SEA_Z),
  project(YARD_SIZE.w + 0.4, YARD_SIZE.d + YARD_SIZE.sea, SEA_Z),
  project(-0.4, YARD_SIZE.d + YARD_SIZE.sea, SEA_Z),
]);

export interface BayShape {
  bay: Bay;
  faces: Face[];
  label: { transform: string; width: number };
}

export const bayShapes: BayShape[] = [...bays]
  .sort((a, b) => a.x + a.w / 2 + a.y + a.d / 2 - (b.x + b.w / 2 + b.y + b.d / 2))
  .sort((a, b) => Number(a.kind === "building") - Number(b.kind === "building"))
  .map((bay) => {
    const base = bay.kind === "building" ? BUILDING : bay.kind === "quay" ? QUAY : PAD;
    return {
      bay,
      faces: prism(rect(bay.x, bay.y, bay.w, bay.d), 0, bay.h, base, bay.kind === "building" ? 1.25 : 1.05),
      label: { transform: groundText(bay.x + 0.18, bay.y + bay.d - 0.22, bay.h), width: bay.w * TILE },
    };
  });

/** Quay bollards along the edge. */
export const bollards = [0.8, 2.6, 4.4, 6.2, 8.0, 9.8, 11.4].map((x) =>
  prism(rect(x, 6.78, 0.14, 0.14), 0.08, 0.26, BOLLARD, 1.3)
);

/* --- Props ----------------------------------------------------------------- */

export interface Line {
  a: Pt;
  b: Pt;
  width: number;
  color: string;
}

/** Gantry over the engine test bench and the mobile crane boom. */
export const propLines: Line[] = [
  // Gantry posts, beam and hook over the engine on test bench TB-01.
  { a: project(6.2, 1.9, 0.14), b: project(6.2, 1.9, 1.5), width: 3, color: FRAME },
  { a: project(7.6, 1.9, 0.14), b: project(7.6, 1.9, 1.5), width: 3, color: FRAME },
  { a: project(6.05, 1.9, 1.5), b: project(7.75, 1.9, 1.5), width: 4, color: FRAME_LIGHT },
  { a: project(6.9, 1.9, 1.5), b: project(6.9, 1.9, 0.95), width: 1.5, color: ROPE },
  // Mobile crane boom over berth 2 and its hook line.
  { a: project(5.6, 6.55, 0.5), b: project(5.9, 8.0, 2.7), width: 3, color: BOOM },
  { a: project(5.9, 8.0, 2.7), b: project(5.9, 8.0, 0.9), width: 1, color: ROPE },
];

export const craneCarrier = prism(rect(5.15, 6.3, 0.9, 0.5), 0.08, 0.42, CRANE_CARRIER, 1.4);

/** Engine on test bench TB-01: bedplate, block and cylinder heads. */
export const benchEngine: Face[] = [
  ...prism(rect(6.45, 1.65, 0.9, 0.5), 0.14, 0.3, STAND, 1.2),
  ...prism(rect(6.55, 1.7, 0.7, 0.4), 0.3, 0.68, CASTING, 1.15),
  ...prism(rect(6.6, 1.75, 0.6, 0.3), 0.68, 0.8, CASTING, 1.3),
];

const LAYDOWN_Z = 0.14;
const crate = (x: number, y: number, w: number, d: number, h: number) => [
  ...prism(rect(x - 0.04, y - 0.04, w + 0.08, d + 0.08), LAYDOWN_Z, LAYDOWN_Z + 0.06, PALLET, 1.1),
  ...prism(rect(x, y, w, d), LAYDOWN_Z + 0.06, LAYDOWN_Z + 0.06 + h, CRATE, 1.2),
];

/**
 * Laydown area: crates of spares on pallets, and an overhauled engine block
 * and turbocharger casing on stands, ordered back to front.
 */
export const laydown: Face[][] = [
  crate(7.45, 3.85, 0.6, 0.5, 0.42),
  crate(8.3, 3.85, 0.6, 0.5, 0.3),
  [...prism(rect(10.1, 3.8, 1.1, 0.6), LAYDOWN_Z, 0.3, STAND, 1.2), ...prism(rect(10.2, 3.85, 0.9, 0.5), 0.3, 0.78, CASTING, 1.15)],
  crate(7.45, 4.6, 0.6, 0.5, 0.55),
  crate(8.3, 4.6, 0.6, 0.5, 0.36),
];

/** Oil drums and turbocharger casings on the laydown, as upright cylinders. */
export const drums: { x: number; y: number; r: number }[] = [
  { x: 10.5, y: 4.85, r: 0.26 },
  { x: 8.05, y: 5.4, r: 0.16 },
  { x: 8.4, y: 5.45, r: 0.16 },
  { x: 8.75, y: 5.4, r: 0.16 },
];

/* --- Vessels --------------------------------------------------------------- */

export interface VesselShape {
  vessel: Vessel;
  faces: Face[];
  lines: Line[];
  label: string;
}

function vesselShape(v: Vessel): VesselShape {
  const { x, y, length: L, beam: B } = v.map;
  const faces: Face[] = [];
  const lines: Line[] = [];
  const bow: Pt[] = [
    [x, y],
    [x + L * 0.8, y],
    [x + L, y + B / 2],
    [x + L * 0.8, y + B],
    [x, y + B],
  ];

  if (v.type === "Jack-up rig") {
    const legs = [
      [x + 0.1, y + 0.1],
      [x + L - 0.32, y + 0.1],
      [x + 0.1, y + B - 0.32],
      [x + L - 0.32, y + B - 0.32],
    ] as Pt[];
    const legFaces = (p: Pt) => prism(rect(p[0], p[1], 0.22, 0.22), SEA_Z, 2.9, RIG_LEG, 1.2);
    faces.push(...legFaces(legs[0]), ...legFaces(legs[1]), ...legFaces(legs[2]));
    faces.push(...prism(rect(x, y, L, B), 1.15, 1.55, HULL, 2.2));
    faces.push(...prism(rect(x + 0.35, y + 0.3, 0.8, 0.7), 1.55, 2.05, HOUSE, 1.05));
    lines.push({ a: project(x + L - 0.6, y + B - 0.6, 1.55), b: project(x + L - 0.6, y + B - 0.6, 3.1), width: 2, color: FRAME_LIGHT });
    faces.push(...legFaces(legs[3]));
  } else if (v.type === "Crane barge") {
    faces.push(...prism(rect(x, y, L, B), SEA_Z, 0.18, HULL, 2.1));
    faces.push(...prism(rect(x + L * 0.72, y + B / 2 - 0.3, 0.6, 0.6), 0.18, 0.75, HOUSE, 1));
    lines.push(
      { a: project(x + L * 0.8, y + B / 2, 0.75), b: project(x + L * 0.25, y + B / 2, 3.2), width: 4, color: BOOM },
      { a: project(x + L * 0.25, y + B / 2, 3.2), b: project(x + L * 0.25, y + B / 2, 0.9), width: 1, color: ROPE }
    );
  } else {
    faces.push(...prism(bow, SEA_Z, 0.22, HULL, 1));
    faces.push(...prism(bow, 0.2, 0.24, DECK, 1.2));
    const house =
      v.type === "Tug"
        ? { at: 0.35, len: 0.35, h: 0.75 }
        : v.type === "PSV"
          ? { at: 0.58, len: 0.22, h: 1.05 }
          : { at: 0.6, len: 0.2, h: 0.95 };
    faces.push(...prism(rect(x + L * house.at, y + 0.14, L * house.len, B - 0.28), 0.24, house.h, HOUSE, 1));
    faces.push(
      ...prism(rect(x + L * house.at + 0.06, y + 0.22, L * house.len * 0.6, B - 0.44), house.h, house.h + 0.22, HOUSE, 0.95)
    );
    lines.push({
      a: project(x + L * (house.at + house.len * 0.4), y + B / 2, house.h + 0.22),
      b: project(x + L * (house.at + house.len * 0.4), y + B / 2, house.h + 0.75),
      width: 1.5,
      color: ROPE,
    });
    if (v.type === "AHTS") {
      // Stern roller and A-frame.
      lines.push(
        { a: project(x + 0.2, y + 0.15, 0.24), b: project(x + 0.35, y + B / 2, 1.2), width: 2.5, color: ROLLER },
        { a: project(x + 0.2, y + B - 0.15, 0.24), b: project(x + 0.35, y + B / 2, 1.2), width: 2.5, color: ROLLER }
      );
    }
  }

  return { vessel: v, faces, lines, label: groundText(x + 0.05, y + B + 0.42, SEA_Z) };
}

export const vesselShapes: VesselShape[] = vessels
  .map(vesselShape)
  .sort((a, b) => a.vessel.map.x + a.vessel.map.y - (b.vessel.map.x + b.vessel.map.y));

/* --- View box -------------------------------------------------------------- */

const corners: Pt[] = [
  project(0, 0, 1.6),
  project(YARD_SIZE.w + 0.4, 0, 0),
  project(-0.4, YARD_SIZE.d + YARD_SIZE.sea, SEA_Z),
  project(YARD_SIZE.w + 0.4, YARD_SIZE.d + YARD_SIZE.sea, SEA_Z),
];
const PAD_X = 16;
const minX = Math.min(...corners.map((c) => c[0])) - PAD_X;
const maxX = Math.max(...corners.map((c) => c[0])) + PAD_X;
const minY = Math.min(...corners.map((c) => c[1])) - 40;
const maxY = Math.max(...corners.map((c) => c[1])) + 12;

export const VIEW = { x: minX, y: minY, w: maxX - minX, h: maxY - minY };

/** Position of a world point as a percentage of the map box (for HTML overlays). */
export function toPercent(x: number, y: number, z = 0) {
  const [sx, sy] = project(x, y, z);
  return { left: ((sx - VIEW.x) / VIEW.w) * 100, top: ((sy - VIEW.y) / VIEW.h) * 100 };
}

export function bayHeight(bayId: string) {
  return bays.find((b) => b.id === bayId)?.h ?? 0;
}
