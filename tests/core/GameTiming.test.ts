import { describe, expect, it } from 'vitest'
import { computeFrameDeltaSeconds } from '../../src/core/Game'

describe('computeFrameDeltaSeconds', () => {
  it('uses fallback on first frame', () => {
    expect(computeFrameDeltaSeconds(1000, 0)).toBeCloseTo(1 / 60)
  })

  it('uses fallback when timestamps go backwards', () => {
    expect(computeFrameDeltaSeconds(1000, 1700000000000)).toBeCloseTo(1 / 60)
  })

  it('caps oversized frame deltas', () => {
    expect(computeFrameDeltaSeconds(2000, 1000)).toBeCloseTo(1 / 30)
  })
})
