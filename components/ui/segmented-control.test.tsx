import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

import { SegmentedControl } from './segmented-control'

const OPTIONS = [
  { value: 'all', label: 'All', count: 12 },
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
] as const

describe('SegmentedControl', () => {
  it('exposes the choices as a named radio group with the current one checked', () => {
    render(<SegmentedControl options={OPTIONS} value="active" onValueChange={vi.fn()} aria-label="Status" />)

    expect(screen.getByRole('radiogroup', { name: 'Status' })).toBeInTheDocument()
    expect(screen.getAllByRole('radio')).toHaveLength(3)
    expect(screen.getByRole('radio', { name: 'Active' })).toBeChecked()
    expect(screen.getByRole('radio', { name: /All/ })).toHaveTextContent('12')
  })

  it('reports the chosen segment', () => {
    const onValueChange = vi.fn()
    render(<SegmentedControl options={OPTIONS} value="all" onValueChange={onValueChange} aria-label="Status" />)

    fireEvent.click(screen.getByRole('radio', { name: 'Paused' }))
    expect(onValueChange).toHaveBeenCalledWith('paused')
  })
})
