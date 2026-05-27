import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import AIController from '../../src/ai/AIController'

interface FakeCycle {
  getPosition: () => THREE.Vector3
  getDirection: () => THREE.Vector3
  setDirection: (direction: THREE.Vector3) => void
}

function createController(
  position: THREE.Vector3,
  direction: THREE.Vector3
): { controller: AIController; cycle: FakeCycle } {
  let currentDirection = direction.clone()
  const cycle: FakeCycle = {
    getPosition: () => position.clone(),
    getDirection: () => currentDirection.clone(),
    setDirection: (nextDirection: THREE.Vector3) => {
      currentDirection = nextDirection.clone()
    },
  }

  const arena = {
    getSize: () => 50,
    getBounds: () => ({ minX: -50, maxX: 50, minZ: -50, maxZ: 50 }),
  }

  const controller = new AIController(cycle as any, arena as any, new THREE.Group())
  return { controller, cycle }
}

describe('AIController steering', () => {
  it('keeps moving forward when there is enough room ahead', () => {
    const { controller, cycle } = createController(
      new THREE.Vector3(0, 0.5, 0),
      new THREE.Vector3(0, 0, 1)
    )

    ;(controller as any).makeDecision()

    expect(cycle.getDirection().x).toBe(0)
    expect(cycle.getDirection().z).toBe(1)
  })

  it('turns away from an incoming wall instead of continuing forward', () => {
    const { controller, cycle } = createController(
      new THREE.Vector3(0, 0.5, 48.8),
      new THREE.Vector3(0, 0, 1)
    )

    ;(controller as any).makeDecision()

    expect(Math.abs(cycle.getDirection().z)).toBe(0)
    expect(Math.abs(cycle.getDirection().x)).toBe(1)
  })

  it('still makes a valid turn while recovering from repeated turn state', () => {
    const { controller, cycle } = createController(
      new THREE.Vector3(0, 0.5, 48.8),
      new THREE.Vector3(0, 0, 1)
    )

    ;(controller as any).lastTurnDirection = -1
    ;(controller as any).sameTurnCount = 2

    ;(controller as any).makeDecision()

    expect(Math.abs(cycle.getDirection().x)).toBe(1)
    expect(Math.abs(cycle.getDirection().z)).toBe(0)
  })
})
