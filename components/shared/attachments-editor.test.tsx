import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import { HttpResponse, http } from 'msw'

import { AttachmentsEditor, type PendingAttachment } from '@/components/shared/attachments-editor'
import { apiClient } from '@/src/lib/api/client'
import { validateAttachmentFile } from '@/src/lib/attachments'
import { API_BASE, server, useMockApi } from '@/src/test/msw/server'
import { renderWithQuery } from '@/src/test/render'
import type { Attachment } from '@/src/types/attachment'

const file = (name: string, size = 3) => new File([new Uint8Array(size)], name)

const STORED: Attachment = {
  id: 'att-1',
  category: 'insurance',
  label: null,
  filename: 'policy.pdf',
  content_type: 'application/pdf',
  size: 2048,
  uploaded_by_user_id: 'user-1',
  created_at: '2026-12-01T10:00:00+08:00',
}

describe('validateAttachmentFile', () => {
  it('accepts documents and images, and only images as a photo', () => {
    expect(validateAttachmentFile(file('contract.docx'))).toBeNull()
    expect(validateAttachmentFile(file('scan.PDF'))).toBeNull()
    expect(validateAttachmentFile(file('page.html'))).toMatch(/PDF, an image/)
    expect(validateAttachmentFile(file('passport.pdf'), true)).toMatch(/\.jpg/)
    expect(validateAttachmentFile(file('me.png'), true)).toBeNull()
    expect(validateAttachmentFile(file('empty.pdf', 0))).toMatch(/empty/)
  })
})

describe('AttachmentsEditor', () => {
  useMockApi()

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('queues picked files on a create form instead of uploading them', () => {
    const onPendingChange = vi.fn()
    renderWithQuery(
      <AttachmentsEditor owner="invoice-entries" idPrefix="t" pending={[]} onPendingChange={onPendingChange} />,
    )

    fireEvent.change(screen.getByLabelText('Attach file'), { target: { files: [file('inv.pdf')] } })

    const [queued] = onPendingChange.mock.calls[0][0] as PendingAttachment[]
    expect(queued).toMatchObject({ category: 'invoice' })
    expect(queued.file.name).toBe('inv.pdf')
  })

  it('lists queued files with what they are', () => {
    renderWithQuery(
      <AttachmentsEditor
        owner="invoice-entries"
        idPrefix="t"
        pending={[{ key: 'k', file: file('cn.pdf'), category: 'credit_note' }]}
        onPendingChange={() => {}}
      />,
    )
    expect(screen.getByText('cn.pdf')).toBeInTheDocument()
    expect(screen.getByText(/Credit note/)).toBeInTheDocument()
  })

  it('uploads at once on a saved record and lists what is stored', async () => {
    server.use(http.get(`${API_BASE}/vehicles/v-1/attachments`, () => HttpResponse.json([STORED])))
    // Multipart uploads are stubbed on the client: jsdom never finishes
    // streaming a File body through MSW.
    const post = vi.spyOn(apiClient, 'post').mockResolvedValue({ ...STORED, id: 'att-2' })
    renderWithQuery(<AttachmentsEditor owner="vehicles" ownerId="v-1" idPrefix="t" />)

    expect(await screen.findByText('policy.pdf')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'View policy.pdf' })).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Attach file'), { target: { files: [file('reg.pdf')] } })

    await waitFor(() => expect(post).toHaveBeenCalled())
    const [url, body] = post.mock.calls[0]
    expect(url).toBe('/vehicles/v-1/attachments')
    expect((body as FormData).get('category')).toBe('registration')
    expect(((body as FormData).get('file') as File).name).toBe('reg.pdf')
  })
})
