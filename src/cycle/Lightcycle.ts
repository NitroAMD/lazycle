import * as THREE from 'three'
import SceneConfig from '../config/SceneConfig'

export default class Lightcycle {
  private position: THREE.Vector3
  private direction: THREE.Vector3
  private speed: number
  private model: THREE.Group
  private turnCooldown: number
  private glowLight: THREE.PointLight

  constructor(position: THREE.Vector3, direction: THREE.Vector3, color?: number) {
    this.position = position.clone()
    this.direction = direction.clone()
    this.speed = 20
    this.turnCooldown = 0
    const hexColor = color ?? SceneConfig.cycleGlowColor
    this.model = this.createModel(hexColor)
  }

  private createModel(color: number): THREE.Group {
    const group = new THREE.Group()

    // ─── Main body — deep indigo with neon emissive edges ───
    const bodyGeometry = new THREE.BoxGeometry(1, 0.45, 2)
    const bodyMaterial = new THREE.MeshPhongMaterial({
      color: SceneConfig.cycleBodyColor,
      emissive: color,
      emissiveIntensity: SceneConfig.cycleEmissiveIntensity,
      shininess: 80,
      specular: 0x0088aa,
    })
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial)
    body.position.y = 0.225
    group.add(body)

    // ─── Neon edge strips — bright cyan outlines ───
    const edgeGeometry = new THREE.BoxGeometry(1.02, 0.05, 2.02)
    const edgeMaterial = new THREE.MeshBasicMaterial({
      color: color,
    })
    const edge = new THREE.Mesh(edgeGeometry, edgeMaterial)
    edge.position.y = 0.45
    group.add(edge)

    // ─── Rider silhouette (slightly taller, darker) ───
    const riderGeometry = new THREE.BoxGeometry(0.6, 0.55, 0.8)
    const riderMaterial = new THREE.MeshPhongMaterial({
      color: 0x001133,
      emissive: color,
      emissiveIntensity: 0.15,
    })
    const rider = new THREE.Mesh(riderGeometry, riderMaterial)
    rider.position.set(0, 0.75, -0.1)
    group.add(rider)

    // ─── Headlights — bright neon spheres ───
    const lightGeometry = new THREE.SphereGeometry(0.12, 12, 12)
    const lightMaterial = new THREE.MeshBasicMaterial({
      color: SceneConfig.cycleHeadlightColor,
    })

    const leftLight = new THREE.Mesh(lightGeometry, lightMaterial)
    leftLight.position.set(-0.3, 0.25, 1.05)
    group.add(leftLight)

    const rightLight = new THREE.Mesh(lightGeometry, lightMaterial)
    rightLight.position.set(0.3, 0.25, 1.05)
    group.add(rightLight)

    // ─── Rear indicator lights (smaller, dimmer) ───
    const rearLightGeo = new THREE.SphereGeometry(0.06, 8, 8)
    const rearLightMat = new THREE.MeshBasicMaterial({
      color: 0x333333,
    })
    const rearLeft = new THREE.Mesh(rearLightGeo, rearLightMat)
    rearLeft.position.set(-0.25, 0.25, -1.05)
    group.add(rearLeft)
    const rearRight = new THREE.Mesh(rearLightGeo, rearLightMat)
    rearRight.position.set(0.25, 0.25, -1.05)
    group.add(rearRight)

    // ─── Point light for glow effect ───
    this.glowLight = new THREE.PointLight(color, 1.5, 8)
    this.glowLight.position.set(0, 0.3, 0)
    group.add(this.glowLight)

    return group
  }

  advance(delta: number): void {
    const moveDistance = this.speed * delta
    this.position.addScaledVector(this.direction, moveDistance)

    // Rotate model to face the direction of movement
    // The bike is built facing forward (Z-axis), so we compute the quaternion
    // needed to rotate from Z-axis to the current direction
    const quat = new THREE.Quaternion()
    quat.setFromUnitVectors(new THREE.Vector3(0, 0, 1), this.direction)
    this.model.quaternion.copy(quat)

    this.turnCooldown = Math.max(0, this.turnCooldown - delta)
  }

  turn(direction: number): void {
    // direction: -1 = left, 1 = right (relative to current direction)
    if (this.turnCooldown > 0) return

    const x = this.direction.x
    const z = this.direction.z
    if (direction < 0) {
      // left turn
      this.direction.set(-z, 0, x)
    } else {
      // right turn
      this.direction.set(z, 0, -x)
    }
    this.direction.normalize()
  }

  getPosition(): THREE.Vector3 {
    return this.position
  }

  getDirection(): THREE.Vector3 {
    return this.direction
  }

  setDirection(direction: THREE.Vector3): void {
    this.direction = direction.clone()
  }

  getModel(): THREE.Group {
    return this.model
  }
}
