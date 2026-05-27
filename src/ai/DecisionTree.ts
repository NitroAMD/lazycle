import * as THREE from 'three'

export interface State {
  position: THREE.Vector3
  direction: THREE.Vector3
  score: number
}

export interface Action {
  direction: THREE.Vector3
  confidence: number
}

export default class DecisionTree {
  private depth: number
  private branchFactor: number

  constructor(depth: number = 5, branchFactor: number = 2) {
    this.depth = depth
    this.branchFactor = branchFactor
  }

  evaluate(position: THREE.Vector3, direction: THREE.Vector3): Action {
    const options = this.generateOptions(direction)
    let bestOption = options[0]
    let bestScore = -Infinity

    for (const option of options) {
      const score = this.scoreDirection(position, option.direction)
      if (score > bestScore) {
        bestScore = score
        bestOption = option
      }
    }

    return bestOption
  }

  private generateOptions(direction: THREE.Vector3): Action[] {
    const right = new THREE.Vector3(-direction.z, 0, direction.x)
    const left = right.clone().multiplyScalar(-1)

    return [
      { direction: left.clone(), confidence: 0.5 },
      { direction: right.clone(), confidence: 0.5 },
    ]
  }

  private scoreDirection(position: THREE.Vector3, direction: THREE.Vector3): number {
    let score = 0

    // Prefer directions that keep away from edges
    const margin = 10
    const nextX = position.x + direction.x * margin
    const nextZ = position.z + direction.z * margin

    if (Math.abs(nextX) < 40) score += 10
    if (Math.abs(nextZ) < 40) score += 10

    // Randomness for variety
    score += Math.random() * 5

    return score
  }
}
