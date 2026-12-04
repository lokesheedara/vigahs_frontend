import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { useBranchScopeStore } from '@/src/stores/branch-scope-store'
import { ROOT_ADMIN_USER, signInAs, signOut } from '@/src/test/render'
import { useAuth } from './use-auth'
import { useBranchScope } from './use-branch-scope'

describe('useAuth and the branch scope', () => {
  afterEach(() => {
    useBranchScopeStore.getState().clear()
    signOut()
  })

  it('drops a root admin’s "view as branch" choice when auth is cleared', () => {
    signInAs('ROOT_ADMIN')
    useBranchScopeStore.setState({ branchId: 'branch-2', ownerId: ROOT_ADMIN_USER.id })
    const { result } = renderHook(() => ({ auth: useAuth(), scope: useBranchScope() }))
    expect(result.current.scope.isViewingAs).toBe(true)

    act(() => result.current.auth.clearAuth())

    expect(useBranchScopeStore.getState()).toMatchObject({ branchId: null, ownerId: null })
  })
})
