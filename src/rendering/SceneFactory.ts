import * as THREE from 'three'
import SceneConfig from '../config/SceneConfig'

export default class SceneFactory {
  static createGrid(arenaSize: number): THREE.GridHelper {
    const grid = new THREE.GridHelper(
      arenaSize * 2,
      arenaSize,
      SceneConfig.gridColor,
      SceneConfig.gridColorSecondary
    )
    return grid
  }

  static createBoundaryWalls(arenaSize: number): THREE.Group {
    const group = new THREE.Group()
    const halfSize = arenaSize

    const wallMaterial = new THREE.MeshBasicMaterial({
      color: SceneConfig.wallColor,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide,
    })

    const wallGeometries = [
      new THREE.BoxGeometry(arenaSize * 2, 3, 1),
      new THREE.BoxGeometry(arenaSize * 2, 3, 1),
      new THREE.BoxGeometry(1, 3, arenaSize * 2),
      new THREE.BoxGeometry(1, 3, arenaSize * 2),
    ]

    const positions = [
      { x: 0, y: 1.5, z: -halfSize },
      { x: 0, y: 1.5, z: halfSize },
      { x: -halfSize, y: 1.5, z: 0 },
      { x: halfSize, y: 1.5, z: 0 },
    ]

    wallGeometries.forEach((geometry, i) => {
      const wall = new THREE.Mesh(geometry, wallMaterial)
      wall.position.set(positions[i].x, positions[i].y, positions[i].z)
      group.add(wall)
    })

    return group
  }

  static createAmbientLight(): THREE.AmbientLight {
    return new THREE.AmbientLight(SceneConfig.ambientLightColor, SceneConfig.ambientLightIntensity)
  }

  static createDirectionalLight(): THREE.DirectionalLight {
    const light = new THREE.DirectionalLight(
      SceneConfig.directionalLightColor,
      SceneConfig.directionalLightIntensity
    )
    light.position.set(50, 50, 50)
    return light
  }
}
