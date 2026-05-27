import * as THREE from 'three'
import Renderer from '../rendering/Renderer'
import Arena from '../arena/Arena'
import CycleManager from '../cycle/CycleManager'
import AIController from '../ai/AIController'
import Lightcycle from '../cycle/Lightcycle'
import AudioManager from '../audio/AudioManager'
import UIManager from '../ui/UIManager'
import GameConfig from '../config/GameConfig'
import {
  checkWallCollision,
  checkTrailCollision,
  type CollisionEvent,
} from '../collision/index'
import type { Position } from '../physics/types'
import type { LightcycleState } from '../gamestate/types'
import {
  createGameState,
  startRace,
  killPlayer,
  isRaceActive,
  type GameState,
} from '../gamestate/index'
import SceneConfig from '../config/SceneConfig'

interface BotState {
  cycle: Lightcycle
  trails: THREE.Group
  trailPositions: THREE.Vector3[]
  controller: AIController
  color: number
  alive: boolean
}

interface ScoreEntry {
  name: string
  score: number
}

export function computeFrameDeltaSeconds(
  timestamp: number,
  lastTimestamp: number
): number {
  const fallback = 1 / 60
  const maxDelta = 1 / 30

  if (lastTimestamp <= 0) return fallback

  const rawDelta = (timestamp - lastTimestamp) / 1000
  if (!Number.isFinite(rawDelta) || rawDelta <= 0) return fallback

  return Math.min(rawDelta, maxDelta)
}

export default class Game {
  private renderer: Renderer
  private arena: Arena
  private cycleManager: CycleManager
  private audio: AudioManager
  private ui: UIManager
  private running: boolean
  private gameState: GameState
  private score: number
  private lap: number
  private health: number
  private lastTime: number
  private bots: BotState[]
  private playerAlive: boolean
  private scoreboard: ScoreEntry[]

  constructor() {
    this.renderer = new Renderer()
    this.arena = new Arena(this.renderer)
    this.cycleManager = new CycleManager(this.renderer, this.arena)
    this.audio = new AudioManager()
    this.ui = new UIManager()
    this.running = false
    this.score = 0
    this.lap = 1
    this.health = 100
    this.lastTime = 0
    this.bots = []
    this.playerAlive = true
    this.scoreboard = []
  }

  start(): void {
    this.running = true
    this.renderer.init()
    this.arena.create()
    this.cycleManager.initialize()

    const playerState: LightcycleState = {
      id: 'player',
      color: '#00EEFF',
      position: { x: 0, y: 0.5, z: 0 },
      trail: [],
      alive: true,
      speed: GameConfig.cycleSpeed,
      turnAngle: 0,
    }
    this.gameState = createGameState([playerState])

    this.audio.init()
    this.ui.showMenu()
    this.ui.updateScoreboard(this.scoreboard)
    this.audio.play('start-music')

    window.addEventListener('keydown', (e) => this.onKeyDown(e))
    window.addEventListener('game-start', () => this.beginRace())
    window.addEventListener('input', (e) => this.onInput(e))
    window.addEventListener('reset', () => this.resetGame())
    window.addEventListener('reset-all', () => this.resetAllProgress())

    requestAnimationFrame((t) => this.animate(t))
  }

  stop(): void {
    this.running = false
  }

  private animate(timestamp: number): void {
    if (!this.running) return

    const delta = computeFrameDeltaSeconds(timestamp, this.lastTime)
    this.lastTime = timestamp

    this.update(delta)
    this.renderer.render()

    requestAnimationFrame((t) => this.animate(t))
  }

  private update(delta: number): void {
    if (isRaceActive(this.gameState)) {
      // Update player
      this.cycleManager.update(delta)

      // Check collisions for player
      if (this.playerAlive) {
        const pos = this.cycleManager.getPosition()
        const collision = this.checkCollisions(pos)
        if (collision) {
          this.playerAlive = false
          this.health = 0
          this.ui.updateHealth(0)
          this.gameState = killPlayer(this.gameState, 'player')
          this.showGameOver()
          return
        }
      }

      // Update bots
      this.updateBots(delta)

      // Score tracking
      this.score += delta * GameConfig.cycleSpeed
      this.ui.updateScore(Math.floor(this.score))
    }
  }

  private checkCollisions(position: THREE.Vector3): CollisionEvent | null {
    const pos: Position = { x: position.x, y: position.y, z: position.z }
    const radius = 0.5

    const wallCollision = checkWallCollision(pos, radius)
    if (wallCollision) return wallCollision

    // Check self-trail collisions (skip last 5 points — they're where the player currently is)
    const trailPositions = this.cycleManager.getTrailPositions()
    if (trailPositions.length > 5) {
      const selfTrail = trailPositions.slice(0, trailPositions.length - 5)
      const trailAsPositions: Position[] = selfTrail.map((v) => ({
        x: v.x, y: v.y, z: v.z,
      }))
      const trailCollision = checkTrailCollision(trailAsPositions, pos, radius, true)
      if (trailCollision) return trailCollision
    }

    // Check bot trail collisions
    for (const bot of this.bots) {
      if (!bot.alive) continue
      if (bot.trailPositions.length === 0) continue
      const botTrail: Position[] = bot.trailPositions.map((v) => ({
        x: v.x, y: v.y, z: v.z,
      }))
      const collision = checkTrailCollision(botTrail, pos, radius, false)
      if (collision) return collision
    }

    return null
  }

  private updateBots(delta: number): void {
    for (const bot of this.bots) {
      if (!bot.alive) continue

      bot.controller.update(delta)
      bot.cycle.advance(delta)
      bot.cycle.getModel().position.copy(bot.cycle.getPosition())

      // ─── Add bot trail segment (core + glow pair) ───
      const pos = bot.cycle.getPosition()

      // Core
      const coreGeo = new THREE.BoxGeometry(0.3, 0.25, 0.3)
      const coreMat = new THREE.MeshBasicMaterial({
        color: bot.color,
        transparent: true,
        opacity: 0.85,
      })
      const core = new THREE.Mesh(coreGeo, coreMat)
      core.position.copy(pos)
      bot.trails.add(core)

      // Glow (wider, transparent)
      const glowGeo = new THREE.BoxGeometry(0.9, 0.25, 0.3)
      const glowMat = new THREE.MeshBasicMaterial({
        color: bot.color,
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
      })
      const glow = new THREE.Mesh(glowGeo, glowMat)
      glow.position.copy(pos)
      bot.trails.add(glow)

      // Limit trail length (pairs — core + glow)
      while (bot.trails.children.length > GameConfig.maxTrailLength * 2) {
        const removed = bot.trails.children[0]
        bot.trails.remove(removed)
        removed.geometry.dispose()
        const m = removed.material as THREE.Material
        if (Array.isArray(m)) m.forEach((mi) => mi.dispose())
        else m.dispose()
      }

      // Track bot trail positions
      bot.trailPositions.push(pos.clone())
      while (bot.trailPositions.length > GameConfig.maxTrailLength) {
        bot.trailPositions.shift()
      }
    }
  }

  private showGameOver(): void {
    const finalScore = Math.floor(this.score)
    this.recordScore(finalScore)

    this.ui.showMenu()
    const menu = document.getElementById('menu-overlay')
    if (menu) {
      const content = menu.querySelector('#menu-content') as HTMLElement
      if (content) {
        const won = this.playerAlive
        content.innerHTML = `
          <h1 class="${won ? 'game-win' : 'game-over'}">${won ? 'YOU WIN!' : 'GAME OVER'}</h1>
          <p>Score: ${finalScore}</p>
          <div id="menu-buttons">
            <button id="btn-restart">${won ? 'Play Again' : 'Try Again'}</button>
            <button id="btn-options">Options</button>
            <button id="btn-reset-all">Reset All</button>
          </div>
        `
      }
    }
    this.ui.updateScoreboard(this.scoreboard)
    this.audio.play('start-music')
    const restartBtn = document.getElementById('btn-restart')
    if (restartBtn) {
      restartBtn.addEventListener('click', () => {
        this.resetGame()
        this.beginRace()
      })
    }
  }

  private beginRace(): void {
    this.audio.stop('start-music')
    this.gameState = startRace(this.gameState, Date.now())
    this.ui.showHUD()
    this.playerAlive = true
    this.spawnAIBots()
  }

  private spawnAIBots(): void {
    const bounds = this.arena.getBounds()
    const numBots = 3

    for (let i = 0; i < numBots; i++) {
      const angle = (Math.PI * 2 * i) / numBots
      const startX = Math.cos(angle) * (bounds.maxX - 10)
      const startZ = Math.sin(angle) * (bounds.maxZ - 10)
      const direction = new THREE.Vector3(
        Math.cos(angle), 0, Math.sin(angle)
      ).normalize()

      const botColor = i === 0 ? 0xff0000 : i === 1 ? 0x00ff00 : 0xffff00

      const botCycle = new Lightcycle(
        new THREE.Vector3(startX, 0.5, startZ),
        direction,
        botColor
      )
      this.renderer.getScene().add(botCycle.getModel())

      const botTrails = new THREE.Group()
      botTrails.position.set(0, 0.1, 0)
      this.renderer.getScene().add(botTrails)

      const botState: BotState = {
        cycle: botCycle,
        trails: botTrails,
        trailPositions: [],
        controller: new AIController(botCycle, this.arena, botTrails),
        color: botColor,
        alive: true,
      }

      this.bots.push(botState)
    }
  }

  private onKeyDown(event: KeyboardEvent): void {
    if (this.isTypingTarget(event.target)) return

    if (event.key === 'r' || event.key === 'R') {
      event.preventDefault()
      this.resetGame()
      return
    }
  }

  private isTypingTarget(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false
    const tagName = target.tagName
    return tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT' || target.isContentEditable
  }

  private onInput(event: Event): void {
    if (!(event instanceof CustomEvent)) return
    const detail = event.detail as { key: string; type: string }
    if (!detail || detail.type !== 'keydown') return

    const key = detail.key
    if (!isRaceActive(this.gameState)) return

    switch (key) {
      case 'ArrowLeft':
      case 'a':
      case 'A':
        event.preventDefault()
        this.turnToward(new THREE.Vector3(-1, 0, 0))
        break
      case 'ArrowRight':
      case 'd':
      case 'D':
        event.preventDefault()
        this.turnToward(new THREE.Vector3(1, 0, 0))
        break
      case 'ArrowUp':
      case 'w':
      case 'W':
        event.preventDefault()
        this.turnToward(new THREE.Vector3(0, 0, -1))
        break
      case 'ArrowDown':
      case 's':
      case 'S':
        event.preventDefault()
        this.turnToward(new THREE.Vector3(0, 0, 1))
        break
    }
  }

  private turnToward(targetDirection: THREE.Vector3): void {
    const current = this.cycleManager.getDirection().clone().setY(0).normalize()
    const target = targetDirection.clone().setY(0).normalize()
    const alignment = current.dot(target)

    if (alignment > 0.999 || alignment < -0.999) return

    const left = new THREE.Vector3(-current.z, 0, current.x)
    const right = new THREE.Vector3(current.z, 0, -current.x)

    if (left.dot(target) > 0.999) {
      this.cycleManager.turnLeft()
      return
    }

    if (right.dot(target) > 0.999) {
      this.cycleManager.turnRight()
    }
  }

  private resetGame(): void {
    // Clean up bot cycles
    for (const bot of this.bots) {
      this.renderer.getScene().remove(bot.cycle.getModel())
      this.renderer.getScene().remove(bot.trails)
    }
    this.bots = []

    // Remove current player model and clear old trail meshes before recreating CycleManager.
    const trailsGroup = this.cycleManager.getTrails()
    const currentCycle = this.cycleManager.getCycle()
    if (currentCycle) {
      this.renderer.getScene().remove(currentCycle.getModel())
    }
    this.renderer.getScene().remove(trailsGroup)

    while (trailsGroup.children.length > 0) {
      const child = trailsGroup.children[0]
      trailsGroup.remove(child)
      child.geometry.dispose()
      const material = child.material as THREE.Material
      if (Array.isArray(material)) material.forEach((m) => m.dispose())
      else material.dispose()
    }

    this.cycleManager = new CycleManager(this.renderer, this.arena)
    this.cycleManager.initialize()

    this.score = 0
    this.lap = 1
    this.health = 100
    this.playerAlive = true

    const playerState: LightcycleState = {
      id: 'player',
      color: '#00EEFF',
      position: { x: 0, y: 0.5, z: 0 },
      trail: [],
      alive: true,
      speed: GameConfig.cycleSpeed,
      turnAngle: 0,
    }
    this.gameState = createGameState([playerState])

    this.ui.updateScore(0)
    this.ui.updateLap(1)
    this.ui.updateHealth(100)
    this.ui.showMenu()
    this.ui.updateScoreboard(this.scoreboard)
    this.audio.play('start-music')
  }

  private resetAllProgress(): void {
    this.scoreboard = []
    this.ui.setPlayerName('')
    this.resetGame()
  }

  private recordScore(score: number): void {
    if (score <= 0) return

    const name = this.ui.getPlayerName().trim() || '(unnamed)'
    this.scoreboard.push({ name, score })
    this.scoreboard.sort((a, b) => b.score - a.score)
    this.scoreboard = this.scoreboard.slice(0, 5)
  }

  getConfig(): GameConfig {
    return GameConfig
  }
}
