import { describe, expect, it } from 'vitest'

import { fleetSignal, stockSignal } from './attention-signals'
import type { FleetSummary, StockSummary } from './overview/compliance'

function fleet(counts: Partial<FleetSummary['counts']>, attention: number): FleetSummary {
  return {
    counts: { overdue: 0, 'due-soon': 0, unrecorded: 0, current: 0, ...counts },
    attention: Array.from({ length: attention }) as FleetSummary['attention'],
  }
}

function stock(counts: Partial<StockSummary['counts']>, attention: number): StockSummary {
  return {
    counts: { out: 0, inspection: 0, low: 0, ...counts },
    attention: Array.from({ length: attention }) as StockSummary['attention'],
  }
}

describe('fleetSignal', () => {
  it('stays quiet while unknown or all in date', () => {
    expect(fleetSignal(undefined)).toBeUndefined()
    expect(fleetSignal(fleet({ current: 4 }, 0))).toBeUndefined()
  })

  it('is alarm once anything is overdue, bronze when only coming up', () => {
    expect(fleetSignal(fleet({ overdue: 1, 'due-soon': 2 }, 3))).toEqual({
      count: 3,
      tone: 'alarm',
      label: '3 vehicles need inspection, 1 overdue',
    })
    expect(fleetSignal(fleet({ 'due-soon': 1 }, 1))).toEqual({
      count: 1,
      tone: 'bronze',
      label: '1 vehicle needs inspection soon',
    })
  })
})

describe('stockSignal', () => {
  it('is alarm when something is out of stock, bronze otherwise', () => {
    expect(stockSignal(stock({}, 0))).toBeUndefined()
    expect(stockSignal(stock({ out: 1, low: 1 }, 2))?.tone).toBe('alarm')
    expect(stockSignal(stock({ low: 1 }, 1))).toEqual({ count: 1, tone: 'bronze', label: '1 stock line needs a look' })
  })
})
