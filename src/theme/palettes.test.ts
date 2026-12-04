import { describe, expect, it } from 'vitest';

import { DEFAULT_PALETTE_ID, PALETTES, paletteBrandVars, paletteCssVars, resolvePalette } from './palettes';

describe('resolvePalette', () => {
  it('finds a palette by id, ignoring case and whitespace', () => {
    expect(resolvePalette(' Graphite ').id).toBe('graphite');
  });

  it('falls back to the default palette for unknown or missing ids', () => {
    expect(resolvePalette('neon-pink').id).toBe(DEFAULT_PALETTE_ID);
    expect(resolvePalette(undefined).id).toBe(DEFAULT_PALETTE_ID);
  });
});

describe('paletteCssVars', () => {
  it('exposes every role as kebab-case --p-* and --brand-* custom properties', () => {
    const vars = paletteCssVars(resolvePalette('night-dock'));
    expect(vars['--p-abyss-deep']).toBe('#04111d');
    expect(vars['--brand-on-bronze']).toBe('#04111d');
    expect(Object.keys(vars)).toHaveLength(26);
  });
});

describe('paletteBrandVars', () => {
  it('writes only the raw --brand-* values', () => {
    const vars = paletteBrandVars(resolvePalette('night-dock'));
    expect(Object.keys(vars).every((key) => key.startsWith('--brand-'))).toBe(true);
    expect(vars['--brand-sea']).toBe('#3eaae6');
  });
});

describe('PALETTES', () => {
  it('has unique ids and only 6-digit hex colours', () => {
    expect(new Set(PALETTES.map((p) => p.id)).size).toBe(PALETTES.length);
    for (const palette of PALETTES) {
      for (const value of Object.values(palette.colors)) {
        expect(value).toMatch(/^#[0-9a-f]{6}$/);
      }
    }
  });
});
