import { describe, it, expect } from 'vitest'
import Pathfinder from '../../src/ai/Pathfinder'
import * as THREE from 'three'

describe('Pathfinder', () => {
  it('should mark cells as visited', () => {
    const pathfinder = new Pathfinder(50)
    pathfinder.markVisited(0, 0)

    expect(pathfinder.isOccupied(0, 0)).toBe(true)
  })

  it('should detect unvisited cells', () => {
    const pathfinder = new Pathfinder(50)
    expect(pathfinder.isOccupied(5, 5)).toBe(false)
  })

  it('should find a safe direction when one is available', () => {
    const pathfinder = new Pathfinder(50)
    pathfinder.markVisited(0, 1)

    const direction = new THREE.Vector3(0, 0, 1)
    const result = pathfinder.findSafeDirection(new THREE.Vector3(0, 0, 0), direction)

    expect(result).not.toBeNull()
  })
})
