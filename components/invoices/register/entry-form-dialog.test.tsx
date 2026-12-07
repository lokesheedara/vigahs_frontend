import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import { HttpResponse, http } from 'msw'

import { EntryFormDialog } from '@/components/invoices/register/entry-form-dialog'
import { API_BASE, server, useMockApi } from '@/src/test/msw/server'
import { renderWithQuery, signOut } from '@/src/test/render'
import { BRANCHES } from '@/src/test/fixtures/branches'
import { LINKED_ENTRY } from '@/src/test/fixtures/invoice-entries'

let createBody: Record<string, unknown> | null = null

function renderDialog(props: Partial<React.ComponentProps<typeof EntryFormDialog>> = {}) {
  return renderWithQuery(
    <EntryFormDialog
      open
      onOpenChange={() => {}}
      year={2026}
      showBranchSelector={false}
      branches={BRANCHES}
      {...props}
    />,
  )
}

function fill(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label, { exact: false }), { target: { value } })
}

describe('EntryFormDialog', () => {
  useMockApi()

  beforeEach(() => {
    createBody = null
    server.use(
      http.post(`${API_BASE}/invoice-entries`, async ({ request }) => {
        createBody = (await request.json()) as Record<string, unknown>
        return HttpResponse.json({ ...LINKED_ENTRY, ...createBody }, { status: 201 })
      }),
    )
  })

  afterEach(() => signOut())

  it('previews the amount after settlement as you type', () => {
    renderDialog()
    fill('Invoice amount', '12500.50')
    fill('Credit note', '500.25')
    expect(screen.getByText('S$12,000.25')).toBeInTheDocument()
  })

  it('blocks a credit note larger than the amount', async () => {
    renderDialog()
    fill('Invoice no.', 'VT-9')
    fill('Vessel name', 'MV Gale')
    fill('Invoice amount', '100')
    fill('Credit note', '150')
    fireEvent.click(screen.getByRole('button', { name: 'Add to register' }))

    expect(await screen.findByText('Credit note cannot exceed the invoice amount')).toBeInTheDocument()
    expect(createBody).toBeNull()
  })

  it('posts a trimmed body pinned to the branch being viewed', async () => {
    renderDialog({ lockedBranchId: 'branch-2' })
    fill('Invoice no.', ' VT-9 ')
    fill('Vessel name', 'MV Gale')
    fill('Invoice amount', '100')
    fireEvent.click(screen.getByRole('button', { name: 'Add to register' }))

    await waitFor(() => expect(createBody).not.toBeNull())
    expect(createBody).toMatchObject({
      invoice_no: 'VT-9',
      vessel_name: 'MV Gale',
      amount: '100',
      branch_id: 'branch-2',
    })
    expect(createBody).not.toHaveProperty('credit_note')
  })

  it('shows a duplicate invoice number on the field', async () => {
    server.use(
      http.post(`${API_BASE}/invoice-entries`, () =>
        HttpResponse.json(
          { detail: "Invoice number VT-9 is already in this branch's register" },
          { status: 409 },
        ),
      ),
    )
    renderDialog()
    fill('Invoice no.', 'VT-9')
    fill('Vessel name', 'MV Gale')
    fill('Invoice amount', '100')
    fireEvent.click(screen.getByRole('button', { name: 'Add to register' }))

    expect(await screen.findByText(/already in this branch's register/)).toBeInTheDocument()
    expect(screen.getByLabelText('Invoice no.', { exact: false })).toHaveAttribute(
      'aria-invalid',
      'true',
    )
  })
})
