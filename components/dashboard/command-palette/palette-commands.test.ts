import { describe, expect, it } from 'vitest'

import { filterCommands } from '@/components/command/command-filter'
import { BRANCHES } from '@/src/test/fixtures/branches'
import { buildPaletteGroups, type PaletteCommand } from './palette-commands'

const labels = (groups: { items: PaletteCommand[] }[]) => groups.flatMap((g) => g.items.map((i) => i.label))

describe('buildPaletteGroups', () => {
  it('gives a branch admin navigation and branch-level quick actions only', () => {
    const groups = buildPaletteGroups({ role: 'ADMIN', isViewingAs: false })
    expect(groups.map((g) => g.id)).toEqual(['navigate', 'create'])
    const all = labels(groups)
    expect(all).toContain('Vehicles')
    expect(all).toContain('Upload invoice')
    expect(all).not.toContain('Branches')
    expect(all).not.toContain('Add branch')
  })

  it('lets a root admin on the company view switch into any branch', () => {
    const groups = buildPaletteGroups({ role: 'ROOT_ADMIN', isViewingAs: false, branches: BRANCHES })
    const switcher = groups.find((g) => g.id === 'branches')!
    expect(switcher.items.map((i) => i.run)).toEqual([
      { type: 'view-as', branchId: 'branch-1' },
      { type: 'view-as', branchId: 'branch-2' },
    ])
    expect(labels(groups)).toContain('Add branch')
  })

  it('offers the way back first while viewing as a branch, and hides company-level creation', () => {
    const groups = buildPaletteGroups({
      role: 'ROOT_ADMIN',
      isViewingAs: true,
      viewingBranchId: 'branch-1',
      branches: BRANCHES,
    })
    const switcher = groups.find((g) => g.id === 'branches')!
    expect(switcher.items.map((i) => i.label)).toEqual(['Exit to company view', 'View as Mysuru Depot'])
    expect(labels(groups)).not.toContain('Add branch')
    expect(labels(groups)).not.toContain('Add admin')
  })

  it('carries the create intent on quick actions', () => {
    const groups = buildPaletteGroups({ role: 'ADMIN', isViewingAs: false })
    const cash = groups.flatMap((g) => g.items).find((i) => i.label === 'Log petty cash')
    expect(cash?.run).toEqual({ type: 'navigate', href: '/petty-cash', create: 'petty-cash' })
  })

  it('finds commands by synonyms through the shared filter', () => {
    const groups = buildPaletteGroups({ role: 'ROOT_ADMIN', isViewingAs: false, branches: BRANCHES })
    expect(labels(filterCommands(groups, 'expense'))).toEqual(['Log petty cash'])
    expect(labels(filterCommands(groups, 'mysuru'))).toEqual(['View as Mysuru Depot'])
    expect(labels(filterCommands(groups, 'fleet'))).toContain('Vehicles')
  })
})
