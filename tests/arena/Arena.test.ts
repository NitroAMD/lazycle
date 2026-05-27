import { describe, it, expect } from 'vitest'
import ArenaConfig from '../../src/config/ArenaConfig'

describe('ArenaConfig', () => {
  it('should have correct arena size', () => {
    expect(ArenaConfig.size).toBe(50)
  })

  it('should have wall height', () => {
    expect(ArenaConfig.wallHeight).toBe(3)
  })

  it('should have boundary bounds', () => {
    const bounds = ArenaConfig.size
    expect(ArenaConfig.size).toBeGreaterThan(0)
    expect(-ArenaConfig.size).toBeLessThan(0)
  })
})
