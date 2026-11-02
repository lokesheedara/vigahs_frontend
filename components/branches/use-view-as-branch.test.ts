import { describe, expect, it } from 'vitest'

import { moduleRoot } from './use-view-as-branch'

describe('moduleRoot', () => {
  it('drops a record id so a branch switch never shows another branch’s record', () => {
    expect(moduleRoot('/vehicles/abc')).toBe('/vehicles')
    expect(moduleRoot('/petty-cash')).toBe('/petty-cash')
    expect(moduleRoot('/')).toBe('/dashboard')
  })
})
