import * as THREE from 'three'

export interface GridCell {
  x: number
  z: number
  visited: boolean
}

export default class Pathfinder {
  private grid: Map<string, GridCell>
  private gridSize: number

  constructor(gridSize: number) {
    this.gridSize = gridSize
    this.grid = new Map()
  }

  private key(x: number, z: number): string {
    return `${Math.round(x)},${Math.round(z)}`
  }

  isOccupied(x: number, z: number): boolean {
    const cell = this.grid.get(this.key(x, z))
    return cell?.visited ?? false
  }

  markVisited(x: number, z: number): void {
    this.grid.set(this.key(x, z), {
      x: Math.round(x),
      z: Math.round(z),
      visited: true,
    })
  }

  findSafeDirection(currentPos: THREE.Vector3, direction: THREE.Vector3): THREE.Vector3 | null {
    const directions = this.getAvailableDirections(direction)

    for (const dir of directions) {
      const nextPos = currentPos.clone().addScaledVector(dir, 1)
      if (!this.isOccupied(nextPos.x, nextPos.z)) {
        return dir
      }
    }

    return null
  }

  private getAvailableDirections(currentDirection: THREE.Vector3): THREE.Vector3[] {
    const available: THREE.Vector3[] = []

    const forward = currentDirection.clone().normalize()
    const left = new THREE.Vector3(-currentDirection.z, 0, currentDirection.x)
    const right = left.clone().multiplyScalar(-1)

    available.push(left, right)

    return available
  }
}
