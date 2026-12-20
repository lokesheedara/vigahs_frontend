import * as React from 'react'
import { act, renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { HttpResponse, http } from 'msw'
import { describe, expect, it, vi } from 'vitest'

import { API_BASE, server, useMockApi } from '@/src/test/msw/server'
import { useLogin } from './use-login'

function setup() {
  const onError = vi.fn()
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } })
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  )
  const hook = renderHook(() => useLogin({ onError }), { wrapper })
  return { onError, hook }
}

async function attemptLogin(): Promise<string> {
  const { onError, hook } = setup()
  await act(async () => {
    await hook.result.current
      .mutate({ email: 'admin@example.com', password: 'wrong-password' })
      .catch(() => undefined)
  })
  await waitFor(() => expect(onError).toHaveBeenCalled())
  return (onError.mock.calls[0][0] as Error).message
}

describe('useLogin errors', () => {
  useMockApi()

  it('tells the user the email or password is wrong on a 401', async () => {
    server.use(
      http.post(`${API_BASE}/auth/login`, () =>
        HttpResponse.json({ detail: 'Invalid email or password' }, { status: 401 }),
      ),
    )
    expect(await attemptLogin()).toBe('Invalid email or password')
  })

  it('shows the lockout explanation on a 429', async () => {
    const detail = 'Account temporarily locked due to too many failed attempts. Please try again later.'
    server.use(
      http.post(`${API_BASE}/auth/login`, () => HttpResponse.json({ detail }, { status: 429 })),
    )
    expect(await attemptLogin()).toBe(detail)
  })

  it('never shows the raw status text for a server fault', async () => {
    server.use(
      http.post(`${API_BASE}/auth/login`, () => new HttpResponse('Internal Server Error', { status: 500 })),
    )
    const message = await attemptLogin()
    expect(message).not.toMatch(/status code/i)
    expect(message).toBe('The server ran into a problem. Please try again shortly.')
  })
})
