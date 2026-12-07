import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { HttpResponse, http } from 'msw'

import { InvoicesWorkspace } from '@/components/invoices/invoices-workspace'
import { API_BASE, useMockApi } from '@/src/test/msw/server'
import { currentTestUser, renderWithQuery, signInAs, signOut } from '@/src/test/render'
import { BRANCHES } from '@/src/test/fixtures/branches'
import {
  LINKED_ENTRY,
  MONTHLY_TOTALS,
  UNLINKED_ENTRY,
  registerFor,
} from '@/src/test/fixtures/invoice-entries'
import { useBranchScopeStore } from '@/src/stores/branch-scope-store'
import type { Invoice } from '@/src/types/invoice'

/** Every register / monthly request the page made, in order. */
let registerRequests: URLSearchParams[] = []
let monthlyRequests: URLSearchParams[] = []

const UPLOAD: Invoice = {
  id: 'doc-1',
  branch_id: 'branch-1',
  uploaded_by: 'user-admin',
  filename: 'vt-2026-001.pdf',
  content_type: 'application/pdf',
  file_type: 'PDF',
  file_size: 20480,
  invoice_date: '2026-03-04',
  description: null,
  created_at: '2026-03-04T10:00:00+08:00',
  linked_entry: { id: LINKED_ENTRY.id, invoice_no: LINKED_ENTRY.invoice_no },
}

const handlers = [
  http.get(`${API_BASE}/auth/me`, () => HttpResponse.json(currentTestUser())),
  http.get(`${API_BASE}/branches`, () => HttpResponse.json(BRANCHES)),
  http.get(`${API_BASE}/invoice-entries/monthly`, ({ request }) => {
    monthlyRequests.push(new URL(request.url).searchParams)
    return HttpResponse.json(MONTHLY_TOTALS)
  }),
  http.get(`${API_BASE}/invoice-entries`, ({ request }) => {
    const params = new URL(request.url).searchParams
    registerRequests.push(params)
    const year = Number(params.get('year'))
    const items = year === 2026 ? [LINKED_ENTRY, UNLINKED_ENTRY] : []
    return HttpResponse.json(registerFor(year, items))
  }),
  http.get(`${API_BASE}/invoices/`, () =>
    HttpResponse.json({ items: [UPLOAD], total: 1, page: 1, page_size: 20, pages: 1 }),
  ),
]

function renderPage(props: Partial<React.ComponentProps<typeof InvoicesWorkspace>> = {}) {
  return renderWithQuery(
    <InvoicesWorkspace initialTab="register" initialYear={2026} currentYear={2026} {...props} />,
  )
}

const lastRegisterRequest = () => registerRequests[registerRequests.length - 1]

describe('Invoice register', () => {
  useMockApi(...handlers)

  beforeEach(() => {
    registerRequests = []
    monthlyRequests = []
    window.history.replaceState(null, '', '/invoices')
  })

  afterEach(() => {
    signOut()
    useBranchScopeStore.getState().clear()
  })

  it('lists the year with right-aligned money and a Total row for the year', async () => {
    signInAs('ROOT_ADMIN')
    renderPage()

    const table = await screen.findByRole('table', { name: 'Invoice register for 2026' })
    expect(await within(table).findByText('VT-2026-001')).toBeInTheDocument()
    expect(within(table).getByText('MT Straits Star')).toBeInTheDocument()
    expect(within(table).getByText('S$12,000.25')).toBeInTheDocument()

    const totalRow = within(table).getByText('Total 2026').closest('tr') as HTMLElement
    expect(within(totalRow).getByText('S$20,500.50')).toBeInTheDocument()
    expect(within(totalRow).getByText('S$500.25')).toBeInTheDocument()
    expect(within(totalRow).getByText('S$20,000.25')).toBeInTheDocument()
    expect(within(totalRow).getByText('2 invoices')).toBeInTheDocument()

    // The linked upload shows as a paperclip; the other row offers to attach.
    expect(
      within(table).getByLabelText('Document for invoice VT-2026-001: vt-2026-001.pdf'),
    ).toBeInTheDocument()
    expect(
      within(table).getByLabelText('Attach a document to invoice VT-2026-002'),
    ).toBeInTheDocument()
  })

  it('shows a Branch column and sends no branch_id in the company-wide view', async () => {
    signInAs('ROOT_ADMIN')
    renderPage()

    const table = await screen.findByRole('table', { name: 'Invoice register for 2026' })
    expect(within(table).getByRole('columnheader', { name: 'Branch' })).toBeInTheDocument()
    expect(await within(table).findByText('Bengaluru HQ')).toBeInTheDocument()
    expect(within(table).getByText('Mysuru Depot')).toBeInTheDocument()
    expect(lastRegisterRequest().has('branch_id')).toBe(false)
  })

  it('scopes to the branch a root admin is viewing as, without a Branch column', async () => {
    const user = signInAs('ROOT_ADMIN')
    useBranchScopeStore.getState().viewAs(user.id, 'branch-1')
    renderPage()

    const table = await screen.findByRole('table', { name: 'Invoice register for 2026' })
    await within(table).findByText('VT-2026-001')
    expect(within(table).queryByRole('columnheader', { name: 'Branch' })).not.toBeInTheDocument()
    expect(lastRegisterRequest().get('branch_id')).toBe('branch-1')
    expect(monthlyRequests[monthlyRequests.length - 1].get('branch_id')).toBe('branch-1')
  })

  it('never sends branch_id for a branch admin', async () => {
    signInAs('ADMIN')
    renderPage()

    const table = await screen.findByRole('table', { name: 'Invoice register for 2026' })
    await within(table).findByText('VT-2026-001')
    expect(within(table).queryByRole('columnheader', { name: 'Branch' })).not.toBeInTheDocument()
    for (const request of [...registerRequests, ...monthlyRequests]) {
      expect(request.has('branch_id')).toBe(false)
    }
  })

  it('switches year with the arrows, refetching and updating the URL', async () => {
    signInAs('ADMIN')
    renderPage()
    await screen.findByText('VT-2026-001')
    expect(lastRegisterRequest().get('year')).toBe('2026')

    fireEvent.click(screen.getByRole('button', { name: 'Previous year, 2025' }))

    expect(await screen.findByText('No invoices in 2025 yet')).toBeInTheDocument()
    expect(lastRegisterRequest().get('year')).toBe('2025')
    expect(monthlyRequests[monthlyRequests.length - 1].get('year')).toBe('2025')
    expect(screen.getByRole('radio', { name: '2025' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('button', { name: 'No earlier year' })).toBeDisabled()
    expect(window.location.search).toBe('?year=2025')

    // No totals row for an empty year.
    expect(screen.queryByText('Total 2025')).not.toBeInTheDocument()
  })

  it('switches year from the keyboard within the year radio group', async () => {
    signInAs('ADMIN')
    renderPage()
    await screen.findByText('VT-2026-001')

    const current = screen.getByRole('radio', { name: '2026' })
    expect(current).toHaveAttribute('tabindex', '0')
    expect(screen.getByRole('radio', { name: '2025' })).toHaveAttribute('tabindex', '-1')

    fireEvent.keyDown(current, { key: 'ArrowLeft' })
    await waitFor(() => expect(lastRegisterRequest().get('year')).toBe('2025'))

    fireEvent.keyDown(screen.getByRole('radio', { name: '2025' }), { key: 'End' })
    await waitFor(() => expect(lastRegisterRequest().get('year')).toBe('2026'))
  })

  it('sends the search term once typing settles', async () => {
    signInAs('ADMIN')
    renderPage()
    await screen.findByText('VT-2026-001')

    fireEvent.change(screen.getByLabelText('Search by invoice number or vessel'), {
      target: { value: '  ocean ' },
    })

    await waitFor(() => expect(lastRegisterRequest().get('search')).toBe('ocean'))
  })

  it('opens on the Documents tab from the URL and shows which upload is linked', async () => {
    signInAs('ADMIN')
    renderPage({ initialTab: 'documents' })

    expect(await screen.findByText('vt-2026-001.pdf')).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Documents' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('columnheader', { name: 'Register' })).toBeInTheDocument()
    expect(screen.getByText('VT-2026-001')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('tab', { name: 'Register' }))
    expect(await screen.findByRole('table', { name: 'Invoice register for 2026' })).toBeInTheDocument()
    expect(window.location.search).toBe('')
  })
})
