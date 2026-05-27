import { describe, expect, it, vi } from 'vitest'
import UIManager from '../../src/ui/UIManager'

function createUIFixture(): void {
  document.body.innerHTML = `
    <div id="hud" class="hidden"></div>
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
    window.addEventListener('game-start', onStart)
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

    window.removeEventListener('game-start', onStart)
  })

  it('renders scoreboard entries in rank order', () => {
    createUIFixture()
    const ui = new UIManager()

    ui.updateScoreboard([420, 210, 75])

    const text = document.getElementById('scoreboard-list')?.textContent ?? ''
    expect(text).toContain('#1420')
    expect(text).toContain('#2210')
    expect(text).toContain('#375')
  })
})
