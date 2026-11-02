import { describe, expect, it } from 'vitest';

import { fillMonths, toMonthBars } from '@/src/lib/invoice-register/chart';
import { MONTHLY_TOTALS } from '@/src/test/fixtures/invoice-entries';

describe('month bucketing', () => {
  it('fills the months the API left out, January first', () => {
    const filled = fillMonths([MONTHLY_TOTALS[6]]);
    expect(filled).toHaveLength(12);
    expect(filled.map((row) => row.month)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(filled[6].amount).toBe('8000.00');
    expect(filled[0]).toMatchObject({ count: 0, amount: '0.00', settlement: '0.00' });
  });

  it('scales every bar against the busiest month', () => {
    const bars = toMonthBars(MONTHLY_TOTALS);
    const march = bars[2];
    const july = bars[6];
    expect(march.label).toBe('Mar');
    expect(march.invoicedRatio).toBe(1);
    expect(march.settledRatio).toBeCloseTo(12000.25 / 12500.5);
    expect(july.invoicedRatio).toBeCloseTo(8000 / 12500.5);
    expect(july.settledRatio).toBe(july.invoicedRatio);
    // Labels keep the exact strings from the API.
    expect(march.creditNote).toBe('500.25');
  });

  it('draws nothing for an empty year instead of dividing by zero', () => {
    const bars = toMonthBars([]);
    expect(bars.every((bar) => bar.invoicedRatio === 0 && bar.settledRatio === 0)).toBe(true);
  });
});
