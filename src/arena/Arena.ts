import * as THREE from 'three'
import Renderer from '../rendering/Renderer'
import ArenaConfig from '../config/ArenaConfig'
import SceneConfig from '../config/SceneConfig'

export default class Arena {
  private renderer: Renderer
  private gridHelper: THREE.GridHelper
  private walls: THREE.Group
  private arenaSize: number

  constructor(renderer: Renderer) {
    this.renderer = renderer
    this.arenaSize = ArenaConfig.size
    this.walls = new THREE.Group()
  }

  create(): void {
    this.renderer.getScene().add(this.walls)

    // ─── Floor grid — bright neon cyan / electric blue ───
    this.gridHelper = new THREE.GridHelper(
      this.arenaSize * 2,
      this.arenaSize,
      SceneConfig.gridColor,
      SceneConfig.gridColorSecondary
    )
    this.renderer.getScene().add(this.gridHelper)

    // ─── Boundary walls — subtle blue-violet glow ───
    this.createWalls()
  }

  private createWalls(): void {
    const wallMaterial = new THREE.MeshBasicMaterial({
      color: SceneConfig.wallColor,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
    })

    const wallHeight = 3
    const halfSize = this.arenaSize

    const wallGeometries = [
      new THREE.BoxGeometry(this.arenaSize * 2, wallHeight, 1),  // bottom
      new THREE.BoxGeometry(this.arenaSize * 2, wallHeight, 1),  // top
      new THREE.BoxGeometry(1, wallHeight, this.arenaSize * 2),  // left
      new THREE.BoxGeometry(1, wallHeight, this.arenaSize * 2),  // right
    ]

    const wallPositions = [
      { x: 0, y: wallHeight / 2, z: -halfSize },
      { x: 0, y: wallHeight / 2, z: halfSize },
      { x: -halfSize, y: wallHeight / 2, z: 0 },
      { x: halfSize, y: wallHeight / 2, z: 0 },
    ]

    wallGeometries.forEach((geometry, i) => {
      const wall = new THREE.Mesh(geometry, wallMaterial)
      wall.position.set(wallPositions[i].x, wallPositions[i].y, wallPositions[i].z)
      this.walls.add(wall)
    })
  }

  getBounds(): { minX: number; maxX: number; minZ: number; maxZ: number } {
    const half = this.arenaSize
    return { minX: -half, maxX: half, minZ: -half, maxZ: half }
  }

  getSize(): number {
    return this.arenaSize
  }
}
