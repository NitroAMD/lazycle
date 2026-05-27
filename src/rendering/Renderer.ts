import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass'
import SceneConfig from '../config/SceneConfig'
import ArenaConfig from '../config/ArenaConfig'

export default class Renderer {
  private scene: THREE.Scene
  private camera: THREE.PerspectiveCamera
  private renderer: THREE.WebGLRenderer
  private composer: EffectComposer

  constructor() {
    const fov = 60
    const halfArena = ArenaConfig.size
    const arenaRadius = Math.sqrt(2) * halfArena
    const distanceToCenter = arenaRadius / Math.tan(THREE.MathUtils.degToRad(fov / 2))
    const cameraAxisDistance = distanceToCenter / Math.sqrt(2)

    this.scene = new THREE.Scene()
    this.camera = new THREE.PerspectiveCamera(
      fov,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    )
    this.camera.position.set(0, cameraAxisDistance, cameraAxisDistance)
    this.camera.lookAt(0, 0, 0)

    // Deep-space background with fog
    this.scene.background = new THREE.Color(SceneConfig.bgColor)
    this.scene.fog = new THREE.Fog(SceneConfig.fogColor, SceneConfig.fogNear, SceneConfig.fogFar)

    const canvas = document.getElementById('game-canvas') as HTMLCanvasElement
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    })
    this.renderer.setSize(window.innerWidth, window.innerHeight)
    this.renderer.setClearColor(SceneConfig.bgColor)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.0

    // Post-processing — bloom / glow
    this.composer = new EffectComposer(this.renderer)
    const renderPass = new RenderPass(this.scene, this.camera)
    this.composer.addPass(renderPass)

    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      SceneConfig.bloomStrength,
      SceneConfig.bloomRadius,
      SceneConfig.bloomThreshold
    )
    this.composer.addPass(bloomPass)
  }

  init(): void {
    // Subtle deep-space ambient — no harsh white
    const ambientLight = new THREE.AmbientLight(SceneConfig.ambientLightColor, SceneConfig.ambientLightIntensity)
    this.scene.add(ambientLight)

    // Cool-toned directional for subtle shading
    const directionalLight = new THREE.DirectionalLight(SceneConfig.directionalLightColor, SceneConfig.directionalLightIntensity)
    directionalLight.position.set(50, 60, 40)
    this.scene.add(directionalLight)

    window.addEventListener('resize', () => this.onResize())
  }

  render(): void {
    this.composer.render()
  }

  getScene(): THREE.Scene {
    return this.scene
  }

  getCamera(): THREE.PerspectiveCamera {
    return this.camera
  }

  getRenderer(): THREE.WebGLRenderer {
    return this.renderer
  }

  getComposer(): EffectComposer {
    return this.composer
  }

  private onResize(): void {
    this.camera.aspect = window.innerWidth / window.innerHeight
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(window.innerWidth, window.innerHeight)
    this.composer.setSize(window.innerWidth, window.innerHeight)
  }
}
