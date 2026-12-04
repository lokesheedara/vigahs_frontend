/**
 * Palette colours for the public site's code. Styling goes through CSS
 * variables (`PALETTE_VAR`, `mix`) so a palette switch recolours it without
 * a re-render; the helpers below are for the few places that need real
 * colour values (isometric shading, three.js), built from `ACTIVE_PALETTE`.
 */
import { ACTIVE_PALETTE } from "@/src/theme/palettes";

/** The active palette's hex colours, by role. */
export const PALETTE = ACTIVE_PALETTE.colors;

/** Palette roles as CSS values, for inline styles, gradients and SVG `style`. */
export const PALETTE_VAR = {
  abyss: "var(--p-abyss)",
  abyssDeep: "var(--p-abyss-deep)",
  hull: "var(--p-hull)",
  hullRaised: "var(--p-hull-raised)",
  steel: "var(--p-steel)",
  foam: "var(--p-foam)",
  mist: "var(--p-mist)",
  bronze: "var(--p-bronze)",
  bronzeDeep: "var(--p-bronze-deep)",
  sea: "var(--p-sea)",
  alarm: "var(--p-alarm)",
  ok: "var(--p-ok)",
} as const;

/** `pct`% of `color` over `base` (transparent by default), as a CSS colour. */
export function mix(color: string, pct: number, base = "transparent"): string {
  return `color-mix(in oklab, ${color} ${pct}%, ${base})`;
}

export type RGB = [number, number, number];

/** "#rrggbb" to its red, green and blue channels. */
export function hexToRgb(hex: string): RGB {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

/** Blend two hex colours: t = 0 gives `from`, t = 1 gives `to`. */
export function mixRgb(from: string, to: string, t: number): RGB {
  const a = hexToRgb(from);
  const b = hexToRgb(to);
  return [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t) as RGB;
}

export function rgbCss([r, g, b]: RGB): string {
  return `rgb(${Math.round(r)} ${Math.round(g)} ${Math.round(b)})`;
}
