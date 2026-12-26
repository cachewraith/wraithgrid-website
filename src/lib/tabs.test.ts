import { describe, expect, it } from 'vitest'
import { nextTab } from './tabs'

describe('nextTab', () => {
  it('moves with the arrows and wraps at both ends', () => {
    expect(nextTab('ArrowRight', 0, 3)).toBe(1)
    expect(nextTab('ArrowRight', 2, 3)).toBe(0)
    expect(nextTab('ArrowLeft', 0, 3)).toBe(2)
  })

  it('jumps with Home and End, and leaves other keys alone', () => {
    expect(nextTab('Home', 2, 3)).toBe(0)
    expect(nextTab('End', 0, 3)).toBe(2)
    expect(nextTab('Tab', 0, 3)).toBeNull()
  })
})
