import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import { HttpResponse, http } from 'msw'

import { PettyCashFormDialog } from '@/components/petty-cash/petty-cash-form-dialog'
import { ReceiptPanel } from '@/components/petty-cash/receipt-panel'
import { apiClient } from '@/src/lib/api/client'
import { API_BASE, server, useMockApi } from '@/src/test/msw/server'
import { renderWithQuery, signOut } from '@/src/test/render'
import { DEBIT_ENTRY } from '@/src/test/fixtures/petty-cash'
import type { PettyCashEntry } from '@/src/types/petty-cash'

const WITH_RECEIPT: PettyCashEntry = {
  ...DEBIT_ENTRY,
  receipt_filename: 'diesel-bill.jpg',
  receipt_content_type: 'image/jpeg',
  receipt_size: 2048,
}

const photo = (name = 'bill.jpg', type = 'image/jpeg') =>
  new File([new Uint8Array([1, 2, 3])], name, { type })

/** `entryId:filename` of every receipt upload, in order. */
let uploaded: string[] = []
let created: Record<string, unknown> | null = null
let receiptDeletes = 0

function mockReceiptApi() {
  // Receipt uploads are stubbed on the client rather than through MSW: jsdom
  // never finishes streaming a File body, so a mocked PUT would never answer.
  vi.spyOn(apiClient, 'put').mockImplementation(async (url: string, body?: unknown) => {
    const id = /\/petty-cash\/([^/]+)\/receipt$/.exec(url)?.[1] ?? '?'
    const file = (body as FormData).get('file') as File
    uploaded.push(`${id}:${file.name}`)
    return { ...DEBIT_ENTRY, id, receipt_filename: file.name, receipt_content_type: file.type, receipt_size: file.size }
  })
  server.use(
    http.post(`${API_BASE}/petty-cash`, async ({ request }) => {
      created = (await request.json()) as Record<string, unknown>
      return HttpResponse.json({ ...DEBIT_ENTRY, ...created, id: 'entry-new' }, { status: 201 })
    }),
    http.delete(`${API_BASE}/petty-cash/:id/receipt`, ({ params }) => {
      receiptDeletes += 1
      return HttpResponse.json({ ...WITH_RECEIPT, id: params.id, receipt_filename: null, receipt_content_type: null, receipt_size: null })
    }),
  )
}

function pick(input: HTMLElement, file: File) {
  fireEvent.change(input, { target: { files: [file] } })
}

describe('petty cash receipts', () => {
  useMockApi()

  beforeEach(() => {
    uploaded = []
    created = null
    receiptDeletes = 0
    mockReceiptApi()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    signOut()
  })

  describe('in the record dialog', () => {
    it('records the entry, then uploads the picked receipt against it', async () => {
      let open = true
      renderWithQuery(
        <PettyCashFormDialog open onOpenChange={(next) => (open = next)} showBranchSelector={false} />,
      )

      fireEvent.change(screen.getByLabelText(/^Amount/), { target: { value: '42.50' } })
      pick(screen.getByLabelText('Receipt'), photo())
      expect(screen.getByText('bill.jpg')).toBeInTheDocument()

      fireEvent.click(screen.getByRole('button', { name: 'Record movement' }))

      await waitFor(() => expect(uploaded).toEqual(['entry-new:bill.jpg']))
      expect(created).toMatchObject({ amount: '42.50' })
      await waitFor(() => expect(open).toBe(false))
    })

    it('records without a receipt when none is picked', async () => {
      renderWithQuery(<PettyCashFormDialog open onOpenChange={() => {}} showBranchSelector={false} />)

      fireEvent.change(screen.getByLabelText(/^Amount/), { target: { value: '10' } })
      fireEvent.click(screen.getByRole('button', { name: 'Record movement' }))

      await waitFor(() => expect(created).not.toBeNull())
      expect(uploaded).toEqual([])
    })

    it('rejects a file that is not a PDF or image before sending anything', () => {
      renderWithQuery(<PettyCashFormDialog open onOpenChange={() => {}} showBranchSelector={false} />)

      pick(screen.getByLabelText('Receipt'), photo('notes.docx', 'application/msword'))

      expect(screen.getByRole('alert')).toHaveTextContent(/PDF or a photo/)
      expect(screen.getByRole('button', { name: 'Record movement' })).toBeDisabled()
    })

    it('uploads just the receipt when correcting an entry with no other change', async () => {
      renderWithQuery(
        <PettyCashFormDialog open onOpenChange={() => {}} entry={DEBIT_ENTRY} showBranchSelector={false} />,
      )

      pick(screen.getByLabelText('Receipt'), photo('late-bill.png', 'image/png'))
      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

      await waitFor(() => expect(uploaded).toEqual(['entry-1:late-bill.png']))
    })
  })

  describe('on the entry page', () => {
    it('offers an upload when the entry has no receipt', async () => {
      renderWithQuery(<ReceiptPanel entry={DEBIT_ENTRY} />)

      expect(screen.getByText(/No receipt attached/)).toBeInTheDocument()
      pick(screen.getByLabelText('Receipt file'), photo())

      await waitFor(() => expect(uploaded).toEqual(['entry-1:bill.jpg']))
    })

    it('shows the attached receipt and can remove it', async () => {
      renderWithQuery(<ReceiptPanel entry={WITH_RECEIPT} />)

      expect(screen.getByText('diesel-bill.jpg')).toBeInTheDocument()
      expect(screen.getByText('2 KB')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'View' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Download' })).toBeInTheDocument()

      fireEvent.click(screen.getByRole('button', { name: 'Remove' }))
      await waitFor(() => expect(receiptDeletes).toBe(1))
    })
  })
})
