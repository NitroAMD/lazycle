import { describe, expect, it, vi } from 'vitest'
import * as THREE from 'three'
import Game from '../../src/core/Game'
import Lightcycle from '../../src/cycle/Lightcycle'
import { checkWallCollision } from '../../src/collision'
import { createGameState, startRace } from '../../src/gamestate'

function createInputEvent(key: string): Event {
  return new CustomEvent('input', {
    detail: { key, type: 'keydown' },
  }) as Event
}

function createFakeGame(racing = true) {
  const cycle = new Lightcycle(
    new THREE.Vector3(0, 0.5, 0),
    new THREE.Vector3(0, 0, 1)
  )
  const baseState = createGameState([
    {
      id: 'player',
      color: '#00EEFF',
      position: { x: 0, y: 0.5, z: 0 },
      trail: [],
      alive: true,
      speed: 20,
      turnAngle: 0,
    },
  ])

  const fakeGame: any = {
    gameState: racing ? startRace(baseState, Date.now()) : baseState,
    cycleManager: {
      getDirection: () => cycle.getDirection(),
      turnLeft: () => cycle.turn(-1),
      turnRight: () => cycle.turn(1),
    },
  }
  fakeGame.turnToward = (targetDirection: THREE.Vector3) => (
    Game.prototype as any
  ).turnToward.call(fakeGame, targetDirection)

  const onInput = (Game.prototype as any).onInput.bind(fakeGame) as (
    event: Event
  ) => void

  return { cycle, onInput }
}

describe('Game input handling', () => {
  it.each(['ArrowLeft', 'a', 'A'])('turns left for %s', (key) => {
    const { cycle, onInput } = createFakeGame(true)

    onInput(createInputEvent(key))

    expect(cycle.getDirection().x).toBe(-1)
    expect(cycle.getDirection().z).toBeCloseTo(0)
  })

  it.each(['ArrowRight', 'd', 'D'])('turns right for %s', (key) => {
    const { cycle, onInput } = createFakeGame(true)

    onInput(createInputEvent(key))

    expect(cycle.getDirection().x).toBe(1)
    expect(cycle.getDirection().z).toBeCloseTo(0)
  })

  it('keeps left intent on repeated ArrowLeft presses', () => {
    const { cycle, onInput } = createFakeGame(true)

    onInput(createInputEvent('ArrowLeft'))
    expect(cycle.getDirection().x).toBe(-1)
    expect(cycle.getDirection().z).toBeCloseTo(0)

    onInput(createInputEvent('ArrowLeft'))
    expect(cycle.getDirection().x).toBe(-1)
    expect(cycle.getDirection().z).toBeCloseTo(0)
  })

  it('keeps right intent on repeated ArrowRight presses', () => {
    const { cycle, onInput } = createFakeGame(true)

    onInput(createInputEvent('ArrowRight'))
    expect(cycle.getDirection().x).toBe(1)
    expect(cycle.getDirection().z).toBeCloseTo(0)

    onInput(createInputEvent('ArrowRight'))
    expect(cycle.getDirection().x).toBe(1)
    expect(cycle.getDirection().z).toBeCloseTo(0)
  })

  it.each(['ArrowUp', 'w', 'W'])(
    'maps to screen-up lane (negative Z) for %s',
    (key) => {
      const { cycle, onInput } = createFakeGame(true)

      onInput(createInputEvent('ArrowLeft'))
      onInput(createInputEvent(key))

      expect(cycle.getDirection().x).toBeCloseTo(0)
      expect(cycle.getDirection().z).toBe(-1)
    }
  )

  it.each(['ArrowDown', 's', 'S'])(
    'maps to screen-down lane (positive Z) for %s',
    (key) => {
      const { cycle, onInput } = createFakeGame(true)

      onInput(createInputEvent('ArrowRight'))
      onInput(createInputEvent(key))

      expect(cycle.getDirection().x).toBeCloseTo(0)
      expect(cycle.getDirection().z).toBe(1)
    }
  )

  it('ignores reverse absolute direction input for ArrowUp', () => {
    const { cycle, onInput } = createFakeGame(true)
    onInput(createInputEvent('ArrowLeft'))
    onInput(createInputEvent('ArrowUp'))
    expect(cycle.getDirection().x).toBeCloseTo(0)
    expect(cycle.getDirection().z).toBe(-1)

    onInput(createInputEvent('ArrowDown'))

    expect(cycle.getDirection().x).toBeCloseTo(0)
    expect(cycle.getDirection().z).toBe(-1)
  })

  it('ignores reverse absolute direction input for ArrowDown', () => {
    const { cycle, onInput } = createFakeGame(true)
    onInput(createInputEvent('ArrowDown'))
    expect(cycle.getDirection().x).toBeCloseTo(0)
    expect(cycle.getDirection().z).toBe(1)

    onInput(createInputEvent('ArrowUp'))

    expect(cycle.getDirection().x).toBeCloseTo(0)
    expect(cycle.getDirection().z).toBe(1)
  })

  it('does not invert ArrowUp and ArrowDown after lateral turns', () => {
    const { cycle, onInput } = createFakeGame(true)

    onInput(createInputEvent('ArrowLeft'))
    onInput(createInputEvent('ArrowUp'))
    expect(cycle.getDirection().x).toBeCloseTo(0)
    expect(cycle.getDirection().z).toBe(-1)

    onInput(createInputEvent('ArrowLeft'))
    onInput(createInputEvent('ArrowDown'))
    expect(cycle.getDirection().x).toBeCloseTo(0)
    expect(cycle.getDirection().z).toBe(1)
  })

  it('ignores immediate opposite horizontal direction input', () => {
    const { cycle, onInput } = createFakeGame(true)

    onInput(createInputEvent('ArrowLeft'))
    expect(cycle.getDirection().x).toBe(-1)
    expect(Math.abs(cycle.getDirection().z)).toBe(0)

    onInput(createInputEvent('ArrowRight'))
    expect(cycle.getDirection().x).toBe(-1)
    expect(cycle.getDirection().z).toBeCloseTo(0)
  })

  it('ignores arrow input while race is not active', () => {
    const { cycle, onInput } = createFakeGame(false)

    onInput(createInputEvent('ArrowLeft'))
    onInput(createInputEvent('ArrowRight'))

    expect(cycle.getDirection().x).toBeCloseTo(0)
    expect(cycle.getDirection().z).toBe(1)
  })

  it('does not hit a wall prematurely during rapid direction changes', () => {
    const { cycle, onInput } = createFakeGame(true)
    const delta = 1 / 30
    let collision = null

    for (let frame = 0; frame < 90; frame++) {
      if (frame === 10) onInput(createInputEvent('ArrowLeft'))
      if (frame === 25) onInput(createInputEvent('ArrowUp'))
      if (frame === 40) onInput(createInputEvent('ArrowRight'))

      cycle.advance(delta)
      const pos = cycle.getPosition()
      collision = checkWallCollision({ x: pos.x, y: pos.y, z: pos.z }, 0.5)
      if (collision) break
    }

    expect(collision).toBeNull()
  })
})

describe('Game keyboard shortcuts', () => {
  it('ignores reset shortcut while typing in an input field', () => {
    const resetGame = vi.fn()
    const preventDefault = vi.fn()
    const input = document.createElement('input')
    const fakeGame: any = { resetGame, isTypingTarget: (Game.prototype as any).isTypingTarget }

    ;(Game.prototype as any).onKeyDown.call(fakeGame, {
      key: 'r',
      target: input,
      preventDefault,
    })

    expect(preventDefault).not.toHaveBeenCalled()
    expect(resetGame).not.toHaveBeenCalled()
  })

  it('handles reset shortcut when not typing in a field', () => {
    const resetGame = vi.fn()
    const preventDefault = vi.fn()
    const fakeGame: any = { resetGame, isTypingTarget: () => false }

    ;(Game.prototype as any).onKeyDown.call(fakeGame, {
      key: 'r',
      target: document.body,
      preventDefault,
    })

    expect(preventDefault).toHaveBeenCalledTimes(1)
    expect(resetGame).toHaveBeenCalledTimes(1)
  })
})

describe('Game audio transitions', () => {
  it('stops start music when race begins', () => {
    const stop = vi.fn()
    const showHUD = vi.fn()
    const spawnAIBots = vi.fn()
    const fakeState = createGameState([
      {
        id: 'player',
        color: '#00EEFF',
        position: { x: 0, y: 0.5, z: 0 },
        trail: [],
        alive: true,
        speed: 20,
        turnAngle: 0,
      },
    ])
    const fakeGame: any = {
      audio: { stop },
      ui: { showHUD },
      gameState: fakeState,
      spawnAIBots,
      playerAlive: false,
    }

    ;(Game.prototype as any).beginRace.call(fakeGame)

    expect(stop).toHaveBeenCalledWith('start-music')
    expect(showHUD).toHaveBeenCalledTimes(1)
    expect(spawnAIBots).toHaveBeenCalledTimes(1)
    expect(fakeGame.playerAlive).toBe(true)
  })
})

describe('Game scoreboard entries', () => {
  it('preserves the player name that was active when each score was recorded', () => {
    const fakeGame: any = {
      scoreboard: [],
      ui: { getPlayerName: () => 'ALPHA' },
    }

    ;(Game.prototype as any).recordScore.call(fakeGame, 100)
    fakeGame.ui.getPlayerName = () => 'BETA'
    ;(Game.prototype as any).recordScore.call(fakeGame, 90)

    expect(fakeGame.scoreboard).toEqual([
      { name: 'ALPHA', score: 100 },
      { name: 'BETA', score: 90 },
    ])
  })

  it('clears scoreboard when resetting all progress', () => {
    const resetGame = vi.fn()
    const setPlayerName = vi.fn()
    const fakeGame: any = {
      scoreboard: [{ name: 'ALPHA', score: 100 }],
      ui: { setPlayerName },
      resetGame,
    }

    ;(Game.prototype as any).resetAllProgress.call(fakeGame)

    expect(fakeGame.scoreboard).toEqual([])
    expect(setPlayerName).toHaveBeenCalledWith('')
    expect(resetGame).toHaveBeenCalledTimes(1)
  })
})
