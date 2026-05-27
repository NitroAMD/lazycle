import * as THREE from 'three'
import Pathfinder from './Pathfinder'
import Lightcycle from '../cycle/Lightcycle'
import Arena from '../arena/Arena'
import GameConfig from '../config/GameConfig'

export default class AIController {
  private pathfinder: Pathfinder
  private cycle: Lightcycle
  private arena: Arena
  private decisionTimer: number
  private trails: THREE.Group
  private turnCooldown: number
  private lastTurnDirection: -1 | 0 | 1
  private sameTurnCount: number

  constructor(cycle: Lightcycle, arena: Arena, trails: THREE.Group) {
    this.cycle = cycle
    this.arena = arena
    this.pathfinder = new Pathfinder(arena.getSize())
    this.decisionTimer = 0
    this.trails = trails
    this.turnCooldown = 0
    this.lastTurnDirection = 0
    this.sameTurnCount = 0
  }

  update(delta: number): void {
    this.decisionTimer -= delta
    this.turnCooldown = Math.max(0, this.turnCooldown - delta)
    if (this.decisionTimer <= 0) {
      this.decisionTimer = 0.12
      this.makeDecision()
    }
  }

  private makeDecision(): void {
    const position = this.cycle.getPosition()
    const direction = this.cycle.getDirection()

    // Check boundaries and mark visited cells
    this.pathfinder.markVisited(position.x, position.z)

    const bounds = this.arena.getBounds()
    const forward = direction.clone().normalize()
    const rightDir = new THREE.Vector3(-forward.z, 0, forward.x)
    const leftDir = rightDir.clone().multiplyScalar(-1)

    const forwardScore = this.evaluateDirection(position, forward, bounds)
    const leftScore = this.evaluateDirection(position, leftDir, bounds)
    const rightScore = this.evaluateDirection(position, rightDir, bounds)
    const bestSideScore = Math.max(leftScore, rightScore)
    const immediateDanger = forwardScore <= 1.5
    const shouldTurn = immediateDanger || forwardScore + 1.5 < bestSideScore

    if (!shouldTurn) return
    if (this.turnCooldown > 0 && !immediateDanger) return

    let turnDirection: -1 | 1 = leftScore >= rightScore ? -1 : 1
    if (this.sameTurnCount >= 2 && this.lastTurnDirection === turnDirection) {
      const alternate: -1 | 1 = turnDirection === -1 ? 1 : -1
      const alternateScore = alternate === -1 ? leftScore : rightScore
      if (alternateScore > 0) {
        turnDirection = alternate
      }
    }

    this.cycle.setDirection(turnDirection === -1 ? leftDir : rightDir)
    if (this.lastTurnDirection === turnDirection) {
      this.sameTurnCount += 1
    } else {
      this.lastTurnDirection = turnDirection
      this.sameTurnCount = 1
    }
    this.turnCooldown = 0.24
  }

  private evaluateDirection(
    position: THREE.Vector3,
    direction: THREE.Vector3,
    bounds: { minX: number; maxX: number; minZ: number; maxZ: number }
  ): number {
    const samples = 7
    const stepDistance = 1.6
    const wallMargin = 1.1
    let score = 0

    for (let i = 1; i <= samples; i += 1) {
      const nextPos = position.clone().addScaledVector(direction, i * stepDistance)
      const withinBounds = (
        nextPos.x > bounds.minX + wallMargin
        && nextPos.x < bounds.maxX - wallMargin
        && nextPos.z > bounds.minZ + wallMargin
        && nextPos.z < bounds.maxZ - wallMargin
      )

      if (!withinBounds) break
      if (this.pathfinder.isOccupied(nextPos.x, nextPos.z)) {
        score -= 0.5
        break
      }

      score += 1
    }

    return score
  }
}
