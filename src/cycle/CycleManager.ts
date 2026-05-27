import * as THREE from 'three'
import Renderer from '../rendering/Renderer'
import Arena from '../arena/Arena'
import Lightcycle from './Lightcycle'
import GameConfig from '../config/GameConfig'
import SceneConfig from '../config/SceneConfig'

export default class CycleManager {
  private renderer: Renderer
  private arena: Arena
  private cycle: Lightcycle | null = null
  private trails: THREE.Group
  private trailWidth: number
  private trailPositions: THREE.Vector3[]

  constructor(renderer: Renderer, arena: Arena) {
    this.renderer = renderer
    this.arena = arena
    this.trails = new THREE.Group()
    this.trailWidth = GameConfig.trailWidth
    this.trailPositions = []
  }

  initialize(): void {
    this.cycle = new Lightcycle(
      new THREE.Vector3(0, 0.5, 0),
      new THREE.Vector3(0, 0, 1)
    )
    this.trails.position.set(0, 0.1, 0)
    this.renderer.getScene().add(this.trails)
    this.renderer.getScene().add(this.cycle!.getModel())
  }

  update(delta: number): void {
    if (!this.cycle) return

    // Get current position before advancing
    const currentPos = this.cycle.getPosition().clone()

    // Advance the cycle
    this.cycle.advance(delta)

    // Create trail segment from old position to new position
    this.addTrailSegment(currentPos, this.cycle.getPosition())

    // Update cycle model in scene
    const model = this.cycle.getModel()
    model.position.copy(this.cycle.getPosition())
  }

  addTrailSegment(from: THREE.Vector3, to: THREE.Vector3): void {
    if (!this.cycle) return

    const direction = to.clone().sub(from)
    const length = direction.length()
    if (length < 0.01) return

    direction.normalize()

    // ─── Solid core trail — bright neon cyan ───
    const coreGeometry = new THREE.BoxGeometry(this.trailWidth, 0.25, length)
    const coreMaterial = new THREE.MeshBasicMaterial({
      color: SceneConfig.trailColor,
      transparent: true,
      opacity: SceneConfig.trailOpacity,
    })
    const coreSegment = new THREE.Mesh(coreGeometry, coreMaterial)
    const midpoint = from.clone().add(to).multiplyScalar(0.5)
    coreSegment.position.copy(midpoint)
    const up = new THREE.Vector3(0, 1, 0)
    coreSegment.quaternion.setFromUnitVectors(up, new THREE.Vector3(direction.x, 0, direction.z).normalize())
    this.trails.add(coreSegment)

    // ─── Glow overlay — wider, more transparent, same color ───
    const glowWidth = this.trailWidth * 3
    const glowGeometry = new THREE.BoxGeometry(glowWidth, 0.25, length)
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: SceneConfig.trailGlowColor,
      transparent: true,
      opacity: SceneConfig.trailGlowOpacity,
      depthWrite: false, // Don't write to depth for transparency overlap
    })
    const glowSegment = new THREE.Mesh(glowGeometry, glowMaterial)
    glowSegment.position.copy(midpoint)
    glowSegment.quaternion.copy(coreSegment.quaternion)
    this.trails.add(glowSegment)

    // Limit trail length (keep pairs — core + glow)
    while (this.trails.children.length > GameConfig.maxTrailLength * 2) {
      const removed = this.trails.children[0]
      this.trails.remove(removed)
      removed.geometry.dispose()
      removed.material.dispose()
    }

    // Track trail positions for collision
    this.trailPositions.push(to.clone())
    while (this.trailPositions.length > GameConfig.maxTrailLength) {
      this.trailPositions.shift()
    }
  }

  getPosition(): THREE.Vector3 {
    return this.cycle ? this.cycle.getPosition() : new THREE.Vector3()
  }

  getDirection(): THREE.Vector3 {
    return this.cycle ? this.cycle.getDirection() : new THREE.Vector3(0, 0, 1)
  }

  setDirection(direction: THREE.Vector3): void {
    if (this.cycle) {
      this.cycle.setDirection(direction)
    }
  }

  getTrails(): THREE.Group {
    return this.trails
  }

  /** Returns a copy of trail positions for collision checking */
  getTrailPositions(): THREE.Vector3[] {
    return [...this.trailPositions]
  }

  getCycle(): Lightcycle | null {
    return this.cycle
  }

  turnLeft(): void {
    this.cycle?.turn(-1)
  }

  turnRight(): void {
    this.cycle?.turn(1)
  }
}
