// theme/palettes.ts
/**
 * Colour palettes for the whole product (public site, staff console, 3D
 * scenes). This file is the single source of truth: app/layout.tsx writes the
 * active palette onto <html> as CSS custom properties (`--p-*`), globals.css
 * maps those onto the Tailwind colours and shadcn tokens, and canvas/WebGL
 * code reads `ACTIVE_PALETTE` directly.
 *
 * The public site uses the palette as is. The staff console is a light theme
 * that takes its accent from the palette's `sea` (see `.console` in
 * globals.css).
 *
 * Pick one with the NEXT_PUBLIC_COLOR_PALETTE environment variable (one of
 * the ids below) and rebuild. Unknown or missing values fall back to
 * `night-dock`.
 *
 * The role names come from the original "Night dock" palette and are kept so
 * the classes in components (bg-hull, text-sea, …) stay stable:
 * - abyss / abyssDeep: page background / deepest panels (sidebar, footer)
 * - hull / hullRaised / steel: card, raised surface, strong border
 * - foam / mist: primary and secondary text
 * - bronze / bronzeDeep: the accent, used for primary actions; onBronze is the text on it
 * - sea: the data colour, used for links, focus, live values and charts
 * - alarm / ok: status colours
 */

export interface PaletteColors {
  abyss: string;
  abyssDeep: string;
  hull: string;
  hullRaised: string;
  steel: string;
  foam: string;
  mist: string;
  bronze: string;
  bronzeDeep: string;
  onBronze: string;
  sea: string;
  alarm: string;
  ok: string;
}

export interface Palette {
  id: string;
  name: string;
  description: string;
  colors: PaletteColors;
}

export const PALETTES = [
  {
    id: 'night-dock',
    name: 'Night dock',
    description: 'Abyss navy, propeller bronze and sea blue. The current look.',
    colors: {
      abyss: '#061827',
      abyssDeep: '#04111d',
      hull: '#0c253b',
      hullRaised: '#12304b',
      steel: '#1d4060',
      foam: '#e8f0f6',
      mist: '#8ea7bd',
      bronze: '#d69e60',
      bronzeDeep: '#a9703a',
      onBronze: '#04111d',
      sea: '#3eaae6',
      alarm: '#ef4b4f',
      ok: '#4fd1a5',
    },
  },
  {
    id: 'graphite',
    name: 'Graphite & safety orange',
    description: 'Neutral charcoal with high-visibility orange, like a yard safety vest.',
    colors: {
      abyss: '#0d0f12',
      abyssDeep: '#08090b',
      hull: '#16191e',
      hullRaised: '#1e2228',
      steel: '#2b3038',
      foam: '#eef0f3',
      mist: '#9aa1ab',
      bronze: '#ff7a1a',
      bronzeDeep: '#c2570a',
      onBronze: '#120a03',
      sea: '#22c3e6',
      alarm: '#f0444b',
      ok: '#3fd08f',
    },
  },
  {
    id: 'lagoon',
    name: 'Lagoon & brass',
    description: 'Deep teal water with polished brass fittings.',
    colors: {
      abyss: '#031716',
      abyssDeep: '#020f0f',
      hull: '#0a2624',
      hullRaised: '#0f3330',
      steel: '#17443f',
      foam: '#e6f4f1',
      mist: '#8fb3ad',
      bronze: '#e3b341',
      bronzeDeep: '#a97f1f',
      onBronze: '#1a1300',
      sea: '#2dd4bf',
      alarm: '#f25c54',
      ok: '#9be15d',
    },
  },
  {
    id: 'admiralty',
    name: 'Admiralty indigo',
    description: 'Naval indigo with signal-flag yellow and periwinkle data.',
    colors: {
      abyss: '#0a0d24',
      abyssDeep: '#060818',
      hull: '#13183a',
      hullRaised: '#1b2150',
      steel: '#283066',
      foam: '#eceefb',
      mist: '#9ca3c9',
      bronze: '#f5c518',
      bronzeDeep: '#b8920a',
      onBronze: '#141000',
      sea: '#7c9cff',
      alarm: '#ff5a6a',
      ok: '#46d6a0',
    },
  },
  {
    id: 'arctic',
    name: 'Arctic slate',
    description: 'Cool slate with mint actions and ice-blue data. The calmest option.',
    colors: {
      abyss: '#0c131b',
      abyssDeep: '#070c12',
      hull: '#141e29',
      hullRaised: '#1b2835',
      steel: '#273747',
      foam: '#f1f5f9',
      mist: '#94a3b8',
      bronze: '#5eead4',
      bronzeDeep: '#14b8a6',
      onBronze: '#04201c',
      sea: '#60a5fa',
      alarm: '#f87171',
      ok: '#86efac',
    },
  },
  {
    id: 'periwinkle',
    name: 'Periwinkle',
    description: 'Ink violet with soft periwinkle and lilac. Matches the clean light console reference.',
    colors: {
      abyss: '#0d0c1d',
      abyssDeep: '#08071a',
      hull: '#17162e',
      hullRaised: '#201f3d',
      steel: '#2e2c52',
      foam: '#eeeefc',
      mist: '#a3a2c6',
      bronze: '#c4b5fd',
      bronzeDeep: '#9b87f5',
      onBronze: '#14112b',
      sea: '#8b8ef3',
      alarm: '#f87171',
      ok: '#4ade80',
    },
  },
  {
    id: 'kelp',
    name: 'Kelp forest',
    description: 'Dark sea-green with electric lime actions and sky-blue data.',
    colors: {
      abyss: '#06120d',
      abyssDeep: '#030b07',
      hull: '#0d2118',
      hullRaised: '#132c20',
      steel: '#1d3d2d',
      foam: '#ecf5ef',
      mist: '#93ad9d',
      bronze: '#c6f04d',
      bronzeDeep: '#8fb81f',
      onBronze: '#0f1a02',
      sea: '#38bdf8',
      alarm: '#f8555a',
      ok: '#4ade80',
    },
  },
] as const satisfies readonly Palette[];

export type PaletteId = (typeof PALETTES)[number]['id'];

export const DEFAULT_PALETTE_ID: PaletteId = 'night-dock';

/** The palette with this id, or the default one for unknown/missing ids. */
export function resolvePalette(id: string | undefined): Palette {
  return (
    PALETTES.find((palette) => palette.id === id?.trim().toLowerCase()) ??
    PALETTES.find((palette) => palette.id === DEFAULT_PALETTE_ID)!
  );
}

/** Inlined at build time, so server and client always agree. */
export const ACTIVE_PALETTE: Palette = resolvePalette(process.env.NEXT_PUBLIC_COLOR_PALETTE);

/** camelCase role → kebab-case, e.g. abyssDeep → abyss-deep. */
function toKebab(role: string): string {
  return role.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

/**
 * The raw `--brand-*` values only, for <html>. globals.css maps them onto the
 * `--p-*` roles in stylesheet rules (not inline), so a scope such as the light
 * console can re-derive the roles; an inline `--p-*` on <html> would win over
 * any stylesheet rule and leak dark-site colours into the console.
 */
export function paletteBrandVars(palette: Palette): Record<string, string> {
  return Object.fromEntries(
    Object.entries(palette.colors).map(([role, value]) => [`--brand-${toKebab(role)}`, value]),
  );
}

/**
 * A palette as CSS custom properties, for a `style` prop on a preview scope. Each role is written
 * twice: `--p-*` is what components use, and `--brand-*` keeps the raw brand
 * value so a scope can re-derive `--p-*` from it (the light staff console
 * does, see `.console` in globals.css).
 */
export function paletteCssVars(palette: Palette): Record<string, string> {
  return Object.fromEntries(
    Object.entries(palette.colors).flatMap(([role, value]) => [
      [`--p-${toKebab(role)}`, value],
      [`--brand-${toKebab(role)}`, value],
    ]),
  );
}
