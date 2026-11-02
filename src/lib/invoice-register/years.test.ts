import { describe, expect, it } from 'vitest';

import {
  buildYearOptions,
  parseYearParam,
  stepYear,
  visibleYears,
  yearForKey,
} from '@/src/lib/invoice-register/years';

describe('year switcher helpers', () => {
  it('merges the selected year into the server list, sorted and unique', () => {
    expect(buildYearOptions([2026, 2024, 2026], 2025)).toEqual([2024, 2025, 2026]);
    expect(buildYearOptions([], 2026)).toEqual([2026]);
    expect(buildYearOptions([1999, 2026], 2026)).toEqual([2026]);
  });

  it('steps to neighbouring years and stops at either end', () => {
    const years = [2024, 2025, 2026];
    expect(stepYear(years, 2025, -1)).toBe(2024);
    expect(stepYear(years, 2025, 1)).toBe(2026);
    expect(stepYear(years, 2024, -1)).toBeUndefined();
    expect(stepYear(years, 2026, 1)).toBeUndefined();
    expect(stepYear(years, 2030, 1)).toBeUndefined();
  });

  it('maps arrow, Home and End keys to a year', () => {
    const years = [2023, 2024, 2025, 2026];
    expect(yearForKey(years, 2025, 'ArrowLeft')).toBe(2024);
    expect(yearForKey(years, 2025, 'ArrowDown')).toBe(2026);
    expect(yearForKey(years, 2025, 'Home')).toBe(2023);
    expect(yearForKey(years, 2025, 'End')).toBe(2026);
    expect(yearForKey(years, 2025, 'Enter')).toBeUndefined();
  });

  it('windows a long list around the selected year', () => {
    const years = [2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];
    expect(visibleYears(years, 2026, 5)).toEqual([2022, 2023, 2024, 2025, 2026]);
    expect(visibleYears(years, 2019, 5)).toEqual([2019, 2020, 2021, 2022, 2023]);
    expect(visibleYears(years, 2022, 5)).toEqual([2020, 2021, 2022, 2023, 2024]);
    expect(visibleYears([2025, 2026], 2026, 5)).toEqual([2025, 2026]);
  });

  it('parses ?year= and falls back on anything out of range', () => {
    expect(parseYearParam('2024', 2026)).toBe(2024);
    expect(parseYearParam(null, 2026)).toBe(2026);
    expect(parseYearParam('24', 2026)).toBe(2026);
    expect(parseYearParam('1999', 2026)).toBe(2026);
    expect(parseYearParam('2024abc', 2026)).toBe(2026);
  });
});
