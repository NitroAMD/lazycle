import { describe, it, expect } from 'vitest'
import * as THREE from 'three'
import Lightcycle from '../../src/cycle/Lightcycle'

describe('Lightcycle', () => {
  it('should move in the given direction', () => {
    const cycle = new Lightcycle(new THREE.Vector3(0, 0.5, 0), new THREE.Vector3(0, 0, 1))
    cycle.advance(0.5)

    const pos = cycle.getPosition()
    expect(pos.z).toBeGreaterThan(0)
  })

  it('should track direction changes', () => {
    const cycle = new Lightcycle(new THREE.Vector3(0, 0.5, 0), new THREE.Vector3(0, 0, 1))
    cycle.turn(1)

    const dir = cycle.getDirection()
    expect(dir.x).toBeGreaterThan(0)
  })

  it('should track left turns', () => {
    const cycle = new Lightcycle(new THREE.Vector3(0, 0.5, 0), new THREE.Vector3(0, 0, 1))
    cycle.turn(-1)

    const dir = cycle.getDirection()
    expect(dir.x).toBeLessThan(0)
  })

  it('should maintain position after turn', () => {
    const cycle = new Lightcycle(new THREE.Vector3(10, 0.5, 20), new THREE.Vector3(0, 0, 1))
    cycle.turn(1)

    const pos = cycle.getPosition()
    expect(pos.x).toBe(10)
    expect(pos.z).toBe(20)
  })

  it('should apply sequential turns relative to current heading', () => {
    const cycle = new Lightcycle(new THREE.Vector3(0, 0.5, 0), new THREE.Vector3(0, 0, 1))

    cycle.turn(-1)
    let dir = cycle.getDirection()
    expect(dir.x).toBeCloseTo(-1)
    expect(dir.z).toBeCloseTo(0)

    cycle.turn(1)
    dir = cycle.getDirection()
    expect(dir.x).toBeCloseTo(0)
    expect(dir.z).toBeCloseTo(1)
  })

  it('should keep turning from negative axis directions correctly', () => {
    const cycle = new Lightcycle(new THREE.Vector3(0, 0.5, 0), new THREE.Vector3(-1, 0, 0))

    cycle.turn(-1)
    let dir = cycle.getDirection()
    expect(dir.x).toBeCloseTo(0)
    expect(dir.z).toBeCloseTo(-1)

    cycle.turn(1)
    dir = cycle.getDirection()
    expect(dir.x).toBeCloseTo(-1)
    expect(dir.z).toBeCloseTo(0)
  })
})
