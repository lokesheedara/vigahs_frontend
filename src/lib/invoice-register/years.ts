// lib/invoice-register/years.ts
//
// Year-switcher logic for the invoice register, kept pure so it can be tested
// without rendering.

/** Earliest / latest year the API accepts (`?year=` is validated 2000–2100). */
export const MIN_REGISTER_YEAR = 2000;
export const MAX_REGISTER_YEAR = 2100;

/** Whether a number is a year the register can be asked for. */
export function isRegisterYear(year: number): boolean {
  return Number.isInteger(year) && year >= MIN_REGISTER_YEAR && year <= MAX_REGISTER_YEAR;
}

/**
 * The years to offer: every year the server reports plus the selected one
 * (which may have no entries yet), de-duplicated and ascending.
 */
export function buildYearOptions(years: readonly number[], selected: number): number[] {
  const unique = new Set(years.filter(isRegisterYear));
  if (isRegisterYear(selected)) unique.add(selected);
  return [...unique].sort((a, b) => a - b);
}

/**
 * The year `delta` steps away from `current` within `options`, or `undefined`
 * at either end. Used by the prev/next arrows and arrow-key navigation.
 */
export function stepYear(
  options: readonly number[],
  current: number,
  delta: number
): number | undefined {
  const index = options.indexOf(current);
  if (index === -1) return undefined;
  return options[index + delta];
}

/** A `?year=` value from the URL, falling back when missing or out of range. */
export function parseYearParam(raw: string | null | undefined, fallback: number): number {
  if (!raw || !/^\d{4}$/.test(raw)) return fallback;
  const year = Number(raw);
  return isRegisterYear(year) ? year : fallback;
}

/**
 * At most `max` years to show as segments, centred on `selected` where the
 * list allows. The arrows still step through every option.
 */
export function visibleYears(
  options: readonly number[],
  selected: number,
  max: number
): number[] {
  if (options.length <= max) return [...options];
  const index = Math.max(0, options.indexOf(selected));
  const start = Math.min(Math.max(0, index - Math.floor(max / 2)), options.length - max);
  return options.slice(start, start + max);
}

/** Where a key press on the year switcher moves to, or `undefined` to ignore it. */
export function yearForKey(
  options: readonly number[],
  current: number,
  key: string
): number | undefined {
  switch (key) {
    case 'ArrowLeft':
    case 'ArrowUp':
      return stepYear(options, current, -1);
    case 'ArrowRight':
    case 'ArrowDown':
      return stepYear(options, current, 1);
    case 'Home':
      return options[0];
    case 'End':
      return options[options.length - 1];
    default:
      return undefined;
  }
}
