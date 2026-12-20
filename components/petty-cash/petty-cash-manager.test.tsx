import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { HttpResponse, http } from 'msw'

import { PettyCashManager } from '@/components/petty-cash/petty-cash-manager'
import { API_BASE, server, useMockApi } from '@/src/test/msw/server'
import { currentTestUser, renderWithQuery, signInAs, signOut } from '@/src/test/render'
import { BRANCHES } from '@/src/test/fixtures/branches'
import { BALANCES, CREDIT_ENTRY, DEBIT_ENTRY } from '@/src/test/fixtures/petty-cash'
import type { PettyCashEntry } from '@/src/types/petty-cash'

/** Every list / balance request the component made, in order. */
let listRequests: URLSearchParams[] = []
let balanceRequests: URLSearchParams[] = []

function entryPage(entries: PettyCashEntry[], page: number, total: number, pageSize = 2) {
  return {
    items: entries,
    total,
    page,
    page_size: pageSize,
    pages: Math.ceil(total / pageSize),
  }
}

/** Two pages of two: page 1 holds the fixtures, page 2 holds one more entry. */
const THIRD_ENTRY: PettyCashEntry = {
  ...DEBIT_ENTRY,
  id: 'entry-3',
  amount: '75.00',
  category: 'stationery',
  description: 'Printer paper',
  entry_date: '2026-07-28',
}

const handlers = [
  // Answers with whoever the test signed in as, so a refetch can't change roles.
  http.get(`${API_BASE}/auth/me`, () => HttpResponse.json(currentTestUser())),
  http.get(`${API_BASE}/branches`, () => HttpResponse.json(BRANCHES)),
  http.get(`${API_BASE}/petty-cash/balance`, ({ request }) => {
    balanceRequests.push(new URL(request.url).searchParams)
    return HttpResponse.json(BALANCES)
  }),
  http.get(`${API_BASE}/petty-cash`, ({ request }) => {
    const params = new URL(request.url).searchParams
    listRequests.push(params)
    const page = Number(params.get('page') ?? '1')
    return HttpResponse.json(
      page === 1
        ? entryPage([DEBIT_ENTRY, CREDIT_ENTRY], 1, 3)
        : entryPage([THIRD_ENTRY], 2, 3),
    )
  }),
]

describe('PettyCashManager', () => {
  useMockApi(...handlers)

  beforeEach(() => {
    listRequests = []
    balanceRequests = []
  })

  afterEach(() => {
    signOut()
  })

  it('renders a page of entries with signed amounts and resolved branches', async () => {
    signInAs('ROOT_ADMIN')
    renderWithQuery(<PettyCashManager />)

    // A debit reads as money out, a credit as money in — the stored amount is
    // positive either way.
    expect(await screen.findByText('-S$1,250.50')).toBeInTheDocument()
    expect(screen.getByText('+S$10,000.00')).toBeInTheDocument()

    expect(screen.getByText('Diesel for the pickup')).toBeInTheDocument()
    expect(screen.getByText('fuel')).toBeInTheDocument()
    expect(screen.getByText('Debit')).toBeInTheDocument()
    expect(screen.getByText('Credit')).toBeInTheDocument()

    // branch_id resolved to a name via the branches list. Scoped to the table:
    // the balance breakdown names the same branches.
    const table = within(screen.getByRole('table'))
    expect(table.getByText('Bengaluru HQ')).toBeInTheDocument()
    expect(table.getByText('Mysuru Depot')).toBeInTheDocument()

    // The sparse credit's unset fields render as dashes, not "null".
    const creditRow = screen.getByRole('row', { name: /Mysuru Depot/ })
    expect(within(creditRow).getAllByText('—').length).toBeGreaterThan(0)
  })

  it('sums the per-branch balances exactly, with no float drift', async () => {
    signInAs('ROOT_ADMIN')
    renderWithQuery(<PettyCashManager />)

    // 5000.00 + 10000.00 in, 1250.50 + 0.00 out, 3749.50 + 10000.00 left.
    expect(await screen.findByText('S$15,000.00')).toBeInTheDocument()
    expect(screen.getByText('S$1,250.50')).toBeInTheDocument()
    expect(screen.getByText('S$13,749.50')).toBeInTheDocument()

    // Without a date filter the figure is the current float.
    expect(screen.getByText('Cash on hand')).toBeInTheDocument()
    expect(screen.getByText(/3 entries across 2 branches/)).toBeInTheDocument()
  })

  it('breaks the balance down per branch for a root admin', async () => {
    signInAs('ROOT_ADMIN')
    renderWithQuery(<PettyCashManager />)

    const breakdown = await screen.findByText('By branch')
    expect(breakdown).toBeInTheDocument()
    expect(screen.getByText('S$3,749.50')).toBeInTheDocument()
    expect(screen.getByText('S$10,000.00')).toBeInTheDocument()
  })

  it('drives pagination from the page/page_size params and the returned envelope', async () => {
    signInAs('ROOT_ADMIN')
    renderWithQuery(<PettyCashManager />)

    await screen.findByText('-S$1,250.50')

    // Counts come from the envelope (total 3, page_size 2 -> 2 pages).
    expect(screen.getByText(/Showing/)).toHaveTextContent('Showing 1–2 of 3')
    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument()

    const firstRequest = listRequests[0]
    expect(firstRequest.get('page')).toBe('1')
    expect(firstRequest.get('page_size')).toBe('20')

    expect(screen.getByLabelText('Previous page')).toBeDisabled()

    fireEvent.click(screen.getByLabelText('Next page'))

    expect(await screen.findByText('Printer paper')).toBeInTheDocument()
    expect(listRequests[listRequests.length - 1].get('page')).toBe('2')
    expect(screen.getByText('Page 2 of 2')).toBeInTheDocument()
    expect(screen.getByText(/Showing/)).toHaveTextContent('Showing 3–3 of 3')
  })

  it('offers the branch filter to a ROOT_ADMIN', async () => {
    signInAs('ROOT_ADMIN')
    renderWithQuery(<PettyCashManager />)

    await screen.findByText('-S$1,250.50')

    expect(screen.getByLabelText('Filter by branch')).toBeInTheDocument()
    expect(screen.getByLabelText('Filter by movement type')).toBeInTheDocument()
  })

  it('hides the branch filter and column from a branch ADMIN, and never sends branch_id', async () => {
    signInAs('ADMIN')
    renderWithQuery(<PettyCashManager />)

    await screen.findByText('-S$1,250.50')

    expect(screen.queryByLabelText('Filter by branch')).not.toBeInTheDocument()
    expect(screen.queryByText('Bengaluru HQ')).not.toBeInTheDocument()
    // The movement filter is still available to a branch admin.
    expect(screen.getByLabelText('Filter by movement type')).toBeInTheDocument()

    for (const request of [...listRequests, ...balanceRequests]) {
      expect(request.has('branch_id')).toBe(false)
    }
  })

  it('sends a date window to both the list and the balance, and relabels the total', async () => {
    signInAs('ADMIN')
    renderWithQuery(<PettyCashManager />)

    await screen.findByText('-S$1,250.50')
    expect(listRequests[0].has('date_from')).toBe(false)

    fireEvent.change(screen.getByLabelText('From date'), {
      target: { value: '2026-08-01' },
    })

    await waitFor(() => {
      expect(listRequests[listRequests.length - 1].get('date_from')).toBe('2026-08-01')
    })
    // The totals must describe the same window as the rows.
    await waitFor(() => {
      expect(balanceRequests[balanceRequests.length - 1].get('date_from')).toBe(
        '2026-08-01',
      )
    })
    // Changing a filter returns to the first page.
    expect(listRequests[listRequests.length - 1].get('page')).toBe('1')

    // With a window the figure is a net movement, not the float.
    expect(await screen.findByText('Net movement')).toBeInTheDocument()
  })

  it('debounces the free-text category filter into a single request', async () => {
    signInAs('ADMIN')
    renderWithQuery(<PettyCashManager />)

    await screen.findByText('-S$1,250.50')
    const requestsBefore = listRequests.length

    const category = screen.getByLabelText('Category')
    fireEvent.change(category, { target: { value: 'f' } })
    fireEvent.change(category, { target: { value: 'fu' } })
    fireEvent.change(category, { target: { value: 'fuel' } })

    await waitFor(() => {
      expect(listRequests[listRequests.length - 1].get('category')).toBe('fuel')
    })

    // One request for the settled value, not one per keystroke.
    expect(listRequests.length - requestsBefore).toBe(1)
    // The category filter does not apply to the totals, which are always
    // credits vs debits.
    for (const request of balanceRequests) {
      expect(request.has('category')).toBe(false)
    }
  })

  it('shows a failed balance as an error rather than a S$0.00 total', async () => {
    signInAs('ADMIN')
    server.use(
      http.get(`${API_BASE}/petty-cash/balance`, () =>
        HttpResponse.json({ detail: 'Balance unavailable' }, { status: 500 }),
      ),
    )

    renderWithQuery(<PettyCashManager />)

    expect(await screen.findByText('The server ran into a problem. Please try again shortly.')).toBeInTheDocument()
    // A wrong-looking zero balance is worse than no balance at all.
    expect(screen.queryByText('S$0.00')).not.toBeInTheDocument()
    expect(screen.queryByText('Cash on hand')).not.toBeInTheDocument()
    // The ledger itself still loads.
    expect(await screen.findByText('-S$1,250.50')).toBeInTheDocument()
  })

  it('surfaces a failed list with a retry action', async () => {
    signInAs('ADMIN')
    server.use(
      http.get(`${API_BASE}/petty-cash`, () =>
        HttpResponse.json({ detail: 'Something broke' }, { status: 500 }),
      ),
    )

    renderWithQuery(<PettyCashManager />)

    expect(await screen.findByText('The server ran into a problem. Please try again shortly.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })
})
