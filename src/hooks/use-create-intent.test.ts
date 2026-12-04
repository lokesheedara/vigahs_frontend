import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useCreateIntentStore } from '@/src/stores/create-intent-store'
import { CREATE_INTENT_TTL_MS, useCreateIntent } from './use-create-intent'

describe('useCreateIntent', () => {
  afterEach(() => {
    vi.useRealTimers()
    useCreateIntentStore.getState().consume()
  })

  it('runs once for its own kind and consumes the request', () => {
    const onCreate = vi.fn()
    const other = vi.fn()
    renderHook(() => {
      useCreateIntent('vehicle', onCreate)
      useCreateIntent('employee', other)
    })

    act(() => useCreateIntentStore.getState().request('vehicle'))

    expect(onCreate).toHaveBeenCalledTimes(1)
    expect(other).not.toHaveBeenCalled()
    expect(useCreateIntentStore.getState().pending).toBeNull()
  })

  it('picks up a request made before the page mounted', () => {
    useCreateIntentStore.getState().request('inventory')
    const onCreate = vi.fn()
    renderHook(() => useCreateIntent('inventory', onCreate))
    expect(onCreate).toHaveBeenCalledTimes(1)
  })

  it('drops a stale request without running it', () => {
    vi.useFakeTimers()
    useCreateIntentStore.getState().request('inventory')
    vi.advanceTimersByTime(CREATE_INTENT_TTL_MS + 1)
    const onCreate = vi.fn()
    renderHook(() => useCreateIntent('inventory', onCreate))
    expect(onCreate).not.toHaveBeenCalled()
    expect(useCreateIntentStore.getState().pending).toBeNull()
  })
})
