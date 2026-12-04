// lib/invoice-register/chart.ts
//
// Month bucketing for the register's 12-month chart. The server sends monthly
// totals; this normalises them to exactly twelve slots and derives the visual
// proportions. Money stays as exact strings for labels — only the bar
// geometry uses numbers.

import { decimalToNumber } from '@/src/lib/decimal';
import type { InvoiceMonthTotals } from '@/src/types/invoice-entry';

export const MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

const ZERO_MONEY = '0.00';

/** One bar of the chart: settled (bottom) + credit note (top) = invoiced. */
export interface MonthBar {
  /** 1-12 */
  month: number;
  label: (typeof MONTH_LABELS)[number];
  count: number;
  amount: string;
  creditNote: string;
  settlement: string;
  /** Share of the tallest month's invoiced amount, 0–1. */
  invoicedRatio: number;
  /** Share of the tallest month's invoiced amount that was settled, 0–1. */
  settledRatio: number;
}

function emptyMonth(month: number): InvoiceMonthTotals {
  return {
    month,
    count: 0,
    amount: ZERO_MONEY,
    credit_note: ZERO_MONEY,
    settlement: ZERO_MONEY,
  };
}

/** Exactly twelve months, January first, filling any month the API omitted. */
export function fillMonths(months: readonly InvoiceMonthTotals[]): InvoiceMonthTotals[] {
  const byMonth = new Map(months.map((row) => [row.month, row]));
  return MONTH_LABELS.map((_, index) => byMonth.get(index + 1) ?? emptyMonth(index + 1));
}

/** Twelve bars scaled against the busiest month (all zero when the year is empty). */
export function toMonthBars(months: readonly InvoiceMonthTotals[]): MonthBar[] {
  const filled = fillMonths(months);
  const peak = Math.max(0, ...filled.map((row) => decimalToNumber(row.amount)));

  return filled.map((row, index) => {
    const ratio = (value: string) => (peak > 0 ? decimalToNumber(value) / peak : 0);
    return {
      month: row.month,
      label: MONTH_LABELS[index],
      count: row.count,
      amount: row.amount,
      creditNote: row.credit_note,
      settlement: row.settlement,
      invoicedRatio: ratio(row.amount),
      settledRatio: ratio(row.settlement),
    };
  });
}
