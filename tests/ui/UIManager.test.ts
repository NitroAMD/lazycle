import { describe, expect, it, vi } from 'vitest'
import UIManager from '../../src/ui/UIManager'

function createUIFixture(): void {
  document.body.innerHTML = `
    <div id="hud" class="hidden">
      <div id="hud-top">
        <span id="score-display">Score: 0</span>
        <span id="hud-controls">
          <span id="lap-display">Lap: 1</span>
          <button id="btn-reset-race" type="button">Reset</button>
        </span>
      </div>
    </div>
    <div id="menu-overlay">
      <div id="menu-content">
        <h1>LAZYCLE</h1>
        <p>a fast-paced lightcycle game inspired by classic Tron-like gameplay</p>
        <div id="menu-buttons">
          <button id="btn-start">Start Race</button>
          <button id="btn-options">Options</button>
        </div>
      </div>
      <aside id="scoreboard-panel">
        <h2>Scoreboard</h2>
        <ol id="scoreboard-list">
          <li class="scoreboard-empty">No scores yet</li>
        </ol>
      </aside>
    </div>
  `
}

describe('UIManager menu interactions', () => {
  it('supports options navigation and starting from the menu', () => {
    createUIFixture()
    const onStart = vi.fn()
    const onReset = vi.fn()
    window.addEventListener('game-start', onStart)
    window.addEventListener('reset', onReset)
    new UIManager()

    ;(document.getElementById('btn-options') as HTMLButtonElement).click()
    let menuText = document.getElementById('menu-content')?.textContent ?? ''
    expect(menuText).toContain('Controls & Setup')
    expect(document.getElementById('btn-options-back')).not.toBeNull()

    ;(document.getElementById('btn-options-back') as HTMLButtonElement).click()
    menuText = document.getElementById('menu-content')?.textContent ?? ''
    expect(menuText).toContain('Start Race')

    ;(document.getElementById('btn-start') as HTMLButtonElement).click()
    expect(onStart).toHaveBeenCalledTimes(1)
    expect(onReset).toHaveBeenCalledTimes(1)

    window.removeEventListener('game-start', onStart)
    window.removeEventListener('reset', onReset)
  })

  it('renders scoreboard entries in rank order', () => {
    createUIFixture()
    const ui = new UIManager()

    ui.updateScoreboard([
      { name: 'RIN', score: 420 },
      { name: 'KAI', score: 210 },
      { name: 'ZED', score: 75 },
    ])

    const rows = Array.from(document.querySelectorAll('#scoreboard-list li'))
    expect(rows).toHaveLength(3)
    expect(rows[0].querySelector('.score-rank')?.textContent).toBe('#1')
    expect(rows[0].querySelector('.player-name')?.textContent).toBe('RIN')
    expect(rows[0].querySelector('.score-value')?.textContent).toBe('420')
    expect(rows[1].querySelector('.score-rank')?.textContent).toBe('#2')
    expect(rows[1].querySelector('.player-name')?.textContent).toBe('KAI')
    expect(rows[1].querySelector('.score-value')?.textContent).toBe('210')
    expect(rows[2].querySelector('.score-rank')?.textContent).toBe('#3')
    expect(rows[2].querySelector('.player-name')?.textContent).toBe('ZED')
    expect(rows[2].querySelector('.score-value')?.textContent).toBe('75')
  })

  it('supports resetting the race from hud button', () => {
    createUIFixture()
    const onStart = vi.fn()
    const onReset = vi.fn()
    window.addEventListener('game-start', onStart)
    window.addEventListener('reset', onReset)
    const ui = new UIManager()

    ui.showHUD()
    ;(document.getElementById('btn-reset-race') as HTMLButtonElement).click()

    expect(onStart).toHaveBeenCalledTimes(1)
    expect(onReset).toHaveBeenCalledTimes(1)

    window.removeEventListener('game-start', onStart)
    window.removeEventListener('reset', onReset)
  })

  it('supports resetting scoreboard from the front menu', () => {
    createUIFixture()
    const onResetAll = vi.fn()
    window.addEventListener('reset-all', onResetAll)
    const ui = new UIManager()

    ui.showMenu()
    ;(document.getElementById('btn-reset-all') as HTMLButtonElement).click()

    expect(onResetAll).toHaveBeenCalledTimes(1)

    window.removeEventListener('reset-all', onResetAll)
  })
})
