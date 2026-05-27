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

  constructor(cycle: Lightcycle, arena: Arena, trails: THREE.Group) {
    this.cycle = cycle
    this.arena = arena
    this.pathfinder = new Pathfinder(arena.getSize())
    this.decisionTimer = 0
    this.trails = trails
  }

  update(delta: number): void {
    this.decisionTimer -= delta
    if (this.decisionTimer <= 0) {
      this.decisionTimer = 0.1
      this.makeDecision()
    }
  }

  private makeDecision(): void {
    const position = this.cycle.getPosition()
    const direction = this.cycle.getDirection()

    // Check boundaries and mark visited cells
    this.pathfinder.markVisited(position.x, position.z)

    const bounds = this.arena.getBounds()
    let newDirection = direction.clone()

    // Check if too close to wall
    const margin = 3
    const x = position.x
    const z = position.z
    let needsTurn = false

    if (x <= bounds.minX + margin || x >= bounds.maxX - margin) {
      const rightDir = new THREE.Vector3(-direction.z, 0, direction.x)
      const leftDir = rightDir.clone().multiplyScalar(-1)

      if (x <= bounds.minX + margin) {
        needsTurn = true
        newDirection = leftDir
      } else {
        needsTurn = true
        newDirection = rightDir
      }
    } else if (z <= bounds.minZ + margin || z >= bounds.maxZ - margin) {
      const rightDir = new THREE.Vector3(-direction.z, 0, direction.x)
      const leftDir = rightDir.clone().multiplyScalar(-1)

      if (z <= bounds.minZ + margin) {
        needsTurn = true
        newDirection = leftDir
      } else {
        needsTurn = true
        newDirection = rightDir
      }
    }

    if (needsTurn) {
      this.cycle.setDirection(newDirection)
    }
  }
}
