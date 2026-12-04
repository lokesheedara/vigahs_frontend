import { describe, expect, it } from 'vitest'

import { filterCommands, scoreCommand, stepIndex, type CommandGroup } from './command-filter'

const GROUPS: CommandGroup[] = [
  {
    id: 'nav',
    heading: 'Go to',
    items: [
      { id: 'vehicles', label: 'Vehicles', keywords: ['fleet'] },
      { id: 'inventory', label: 'Inventory', hint: 'Stock items' },
      { id: 'vehicle-types', label: 'Vehicle types' },
    ],
  },
  {
    id: 'create',
    heading: 'Quick actions',
    items: [
      { id: 'upload', label: 'Upload invoice', keywords: ['bill'] },
      { id: 'cash', label: 'Log petty cash' },
    ],
  },
  { id: 'empty', heading: 'Empty', items: [] },
]

const ids = (groups: CommandGroup[]) => groups.flatMap((g) => g.items.map((i) => i.id))

describe('scoreCommand', () => {
  it('ranks a label prefix above a later word, a substring and a keyword', () => {
    const item = { id: 'x', label: 'Petty cash', keywords: ['float'] }
    expect(scoreCommand(item, 'pet')).toBeGreaterThan(scoreCommand(item, 'cash'))
    expect(scoreCommand(item, 'cash')).toBeGreaterThan(scoreCommand(item, 'ash'))
    expect(scoreCommand(item, 'ash')).toBeGreaterThan(scoreCommand(item, 'float'))
    expect(scoreCommand(item, 'float')).toBeGreaterThan(0)
  })

  it('requires every term to match and ignores case', () => {
    const item = { id: 'x', label: 'Upload invoice', keywords: ['bill'] }
    expect(scoreCommand(item, 'UPLOAD bill')).toBeGreaterThan(0)
    expect(scoreCommand(item, 'upload vehicle')).toBe(0)
  })
})

describe('filterCommands', () => {
  it('returns every non-empty group untouched for a blank query', () => {
    expect(filterCommands(GROUPS, '   ').map((g) => g.id)).toEqual(['nav', 'create'])
    expect(ids(filterCommands(GROUPS, ''))).toEqual(['vehicles', 'inventory', 'vehicle-types', 'upload', 'cash'])
  })

  it('keeps matches, best first within a group, and drops empty groups', () => {
    const result = filterCommands(GROUPS, 'vehicle')
    expect(result.map((g) => g.id)).toEqual(['nav'])
    expect(ids(result)).toEqual(['vehicles', 'vehicle-types'])
  })

  it('matches hints and keywords', () => {
    expect(ids(filterCommands(GROUPS, 'fleet'))).toEqual(['vehicles'])
    expect(ids(filterCommands(GROUPS, 'stock'))).toEqual(['inventory'])
    expect(ids(filterCommands(GROUPS, 'bill'))).toEqual(['upload'])
  })

  it('returns nothing when nothing matches', () => {
    expect(filterCommands(GROUPS, 'zzz')).toEqual([])
  })
})

describe('stepIndex', () => {
  it('wraps at both ends', () => {
    expect(stepIndex(0, -1, 3)).toBe(2)
    expect(stepIndex(2, 1, 3)).toBe(0)
    expect(stepIndex(1, 1, 3)).toBe(2)
  })

  it('stays at zero for an empty list', () => {
    expect(stepIndex(0, 1, 0)).toBe(0)
  })
})
