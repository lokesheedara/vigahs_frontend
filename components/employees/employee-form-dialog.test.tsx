import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import { HttpResponse, http } from 'msw'

import { EmployeeFormDialog } from '@/components/employees/employee-form-dialog'
import { API_BASE, server, useMockApi } from '@/src/test/msw/server'
import { renderWithQuery, signOut } from '@/src/test/render'
import { ANKATHI, BRANCHES } from '@/src/test/fixtures/employees'

let postBody: Record<string, unknown> | null = null
let patchBody: Record<string, unknown> | null = null

function renderDialog(props: Partial<React.ComponentProps<typeof EmployeeFormDialog>> = {}) {
  const onOpenChange = vi.fn()
  renderWithQuery(
    <EmployeeFormDialog open onOpenChange={onOpenChange} lockedBranchId="branch-1" {...props} />,
  )
  return onOpenChange
}

function type(label: string | RegExp, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}

describe('EmployeeFormDialog', () => {
  useMockApi()

  beforeEach(() => {
    postBody = null
    patchBody = null
    server.use(
      http.post(`${API_BASE}/employees`, async ({ request }) => {
        postBody = (await request.json()) as Record<string, unknown>
        return HttpResponse.json({ ...ANKATHI, ...postBody }, { status: 201 })
      }),
      http.patch(`${API_BASE}/employees/:id`, async ({ request }) => {
        patchBody = (await request.json()) as Record<string, unknown>
        return HttpResponse.json({ ...ANKATHI, ...patchBody })
      }),
    )
  })

  afterEach(() => {
    signOut()
  })

  it('has every section', () => {
    renderDialog()
    for (const title of ['Personal', 'Work pass', 'Passport', 'Safety cards', 'Pay', 'Training', 'Documents']) {
      expect(screen.getByText(title)).toBeInTheDocument()
    }
    expect(screen.getByRole('checkbox', { name: 'WSQ (Rigger & Signal)' })).toBeInTheDocument()
  })

  it('hides the branch selector when the branch is locked and shows it otherwise', () => {
    renderDialog()
    expect(screen.queryByLabelText(/^Branch/)).not.toBeInTheDocument()
  })

  it('offers a branch selector to a root admin on the company view', () => {
    renderDialog({ lockedBranchId: undefined, branches: BRANCHES })
    expect(screen.getByLabelText(/^Branch/)).toBeInTheDocument()
  })

  it('requires a name', async () => {
    renderDialog()
    fireEvent.click(screen.getByRole('button', { name: 'Add employee' }))
    expect(await screen.findByText('Full name is required')).toBeInTheDocument()
    expect(postBody).toBeNull()
  })

  it('creates a worker with no email, normalising blanks to null', async () => {
    const onOpenChange = renderDialog()
    type('Full name *', 'Jingga bin Eyai')
    type('Nationality', 'malaysian')
    type('FIN no.', 'F7801867N')
    type('Passport expiry', '2027-05-28')
    type('Date of application', '2026-11-02')
    type('Rate per hour', '12.50')
    fireEvent.click(screen.getByRole('checkbox', { name: 'WAH (S)' }))
    type('WAH (S) card no.', 'C-77')
    type('WAH (S) expiry date', '2028-01-31')
    fireEvent.click(screen.getByRole('button', { name: 'Add another course' }))
    type('Course name', 'Confined Space')
    fireEvent.click(screen.getByRole('button', { name: 'Add employee' }))

    await waitFor(() => expect(postBody).not.toBeNull())
    expect(postBody).toMatchObject({
      full_name: 'Jingga bin Eyai',
      branch_id: 'branch-1',
      email: null,
      nationality: 'MALAYSIAN',
      fin_no: 'F7801867N',
      passport_expiry: '2027-05-28',
      handphone: null,
      application_date: '2026-11-02',
      hourly_rate: '12.50',
      daily_rate: null,
      trainings: [
        { course: 'WAH_S', card_no: 'C-77', issue_date: null, expiry_date: '2028-01-31' },
        { course: 'Confined Space', card_no: null, issue_date: null, expiry_date: null },
      ],
    })
    expect(postBody).not.toHaveProperty('joining_date')
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
  })

  it('edits through PATCH without a branch and can clear a field', async () => {
    renderDialog({ employee: ANKATHI, lockedBranchId: undefined })
    expect(screen.getByRole('heading', { name: 'Edit employee' })).toBeInTheDocument()
    expect(screen.getByLabelText('Work permit expiry')).toHaveValue(ANKATHI.work_permit_expiry)

    type('FIN no.', '')
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

    await waitFor(() => expect(patchBody).not.toBeNull())
    expect(patchBody).toMatchObject({ fin_no: null, is_active: true })
    expect(patchBody).not.toHaveProperty('branch_id')
  })
})
