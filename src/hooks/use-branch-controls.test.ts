import { describe, expect, it } from 'vitest'

import { deriveBranchControls, resolveListBranchId } from './use-branch-controls'

describe('deriveBranchControls', () => {
  it('offers branch controls to a root admin on the company view', () => {
    const controls = deriveBranchControls({ isRoot: true, isViewingAs: false, branchId: undefined })
    expect(controls).toEqual({ queryBranchId: undefined, lockedBranchId: undefined, showBranchControls: true })
    expect(resolveListBranchId(controls, 'branch-9')).toBe('branch-9')
    expect(resolveListBranchId(controls, undefined)).toBeUndefined()
  })

  it('locks everything to the branch a root admin is viewing as', () => {
    const controls = deriveBranchControls({ isRoot: true, isViewingAs: true, branchId: 'branch-2' })
    expect(controls).toEqual({ queryBranchId: 'branch-2', lockedBranchId: 'branch-2', showBranchControls: false })
    // A filter left over from the company view never overrides the lock.
    expect(resolveListBranchId(controls, 'branch-9')).toBe('branch-2')
  })

  it('leaves a branch admin to the server: no controls, no branch sent', () => {
    const controls = deriveBranchControls({ isRoot: false, isViewingAs: false, branchId: 'branch-1' })
    expect(controls).toEqual({ queryBranchId: undefined, lockedBranchId: undefined, showBranchControls: false })
    expect(resolveListBranchId(controls, 'branch-9')).toBeUndefined()
  })
})
