export default class UIManager {
  private hudElement: HTMLElement | null
  private menuElement: HTMLElement | null
  private playerName: string

  constructor() {
    this.hudElement = document.getElementById('hud')
    this.menuElement = document.getElementById('menu-overlay')
    this.playerName = ''

    this.bindEvents()
  }

  private bindEvents(): void {
    this.menuElement?.addEventListener('click', (event) => this.handleClick(event))
    this.hudElement?.addEventListener('click', (event) => this.handleClick(event))

    document.addEventListener('keydown', (e) => this.handleKeyDown(e))
  }

  showMenu(): void {
    if (this.menuElement) {
      this.menuElement.style.display = 'flex'
    }
    if (this.hudElement) {
      this.hudElement.classList.add('hidden')
    }
    this.renderMainMenu()
  }

  showHUD(): void {
    if (this.menuElement) {
      this.menuElement.style.display = 'none'
    }
    if (this.hudElement) {
      this.hudElement.classList.remove('hidden')
    }
  }

  startGame(): void {
    window.dispatchEvent(new CustomEvent('reset'))
    window.dispatchEvent(new CustomEvent('game-start'))
  }

  resetProgress(): void {
    window.dispatchEvent(new CustomEvent('reset-all'))
  }

  showOptions(): void {
    const content = document.getElementById('menu-content')
    if (!content) return

    content.innerHTML = `
      <h1>Options</h1>
      <p>Controls & Setup</p>
      <div id="menu-buttons">
        <div id="name-input-container" class="name-input-container">
          <label for="options-name-input" class="name-input-label">Player Name</label>
          <input id="options-name-input" type="text" placeholder="Player name" maxlength="20" value="${this.escapeHtml(this.playerName)}" />
          <button id="btn-save-name" class="name-save-button">Save Name</button>
        </div>
        <button id="btn-options-back">Back</button>
      </div>
      <p class="menu-help">Steer: ← / → or A / D</p>
      <p class="menu-help">Directional Assist: ↑ / ↓ or W / S</p>
      <p class="menu-help">Restart: R</p>
    `
  }

  updateScore(score: number): void {
    const scoreDisplay = document.getElementById('score-display')
    if (scoreDisplay) {
      scoreDisplay.textContent = `Score: ${score}`
    }
  }

  updateLap(lap: number): void {
    const lapDisplay = document.getElementById('lap-display')
    if (lapDisplay) {
      lapDisplay.textContent = `Lap: ${lap}`
    }
  }

  updateHealth(health: number): void {
    const healthFill = document.getElementById('health-fill')
    if (healthFill) {
      const percentage = Math.max(0, Math.min(100, health))
      healthFill.style.width = `${percentage}%`
    }
  }

  updateScoreboard(scores: Array<{ name: string; score: number }>): void {
    const scoreboardList = document.getElementById('scoreboard-list')
    if (!scoreboardList) return

    if (scores.length === 0) {
      scoreboardList.innerHTML = '<li class="scoreboard-empty">No scores yet</li>'
      return
    }

    scoreboardList.innerHTML = scores
      .map((entry, index) => `
        <li>
          <span class="score-rank">#${index + 1}</span>
          <span class="player-name">${this.escapeHtml(entry.name || '(unnamed)')}</span>
          <span class="score-value">${entry.score}</span>
        </li>
      `)
      .join('')
  }

  setPlayerName(name: string): void {
    this.playerName = name
  }

  getPlayerName(): string {
    return this.playerName
  }

  private handleKeyDown(event: KeyboardEvent): void {
    window.dispatchEvent(new CustomEvent('input', {
      detail: {
        key: event.key,
        type: 'keydown',
      },
    }))
  }

  private handleClick(event: MouseEvent): void {
    const target = event.target as HTMLElement | null
    if (!target) return

    if (target.id === 'btn-start') {
      // Save name from main menu input before starting
      const nameInput = document.getElementById('player-name-input') as HTMLInputElement | null
      if (nameInput && nameInput.value.trim()) {
        this.setPlayerName(nameInput.value.trim())
      }
      this.startGame()
      return
    }

    if (target.id === 'btn-options') {
      this.showOptions()
      return
    }

    if (target.id === 'btn-save-name') {
      const nameInput = document.getElementById('options-name-input') as HTMLInputElement | null
      if (nameInput && nameInput.value.trim()) {
        this.setPlayerName(nameInput.value.trim())
      }
      return
    }

    if (target.id === 'btn-options-back') {
      this.renderMainMenu()
      return
    }

    if (target.id === 'btn-reset-race') {
      this.startGame()
      return
    }

    if (target.id === 'btn-reset-all') {
      this.resetProgress()
    }
  }

  private renderMainMenu(): void {
    const content = document.getElementById('menu-content')
    if (!content) return

    content.innerHTML = `
      <h1>LAZYCLE</h1>
      <p class="tagline">a fast-paced lightcycle game inspired by classic Tron-like gameplay</p>
      <div id="menu-buttons">
        <div id="name-input-container" class="name-input-container">
          <label for="player-name-input" class="name-input-label">Rider Name</label>
          <input id="player-name-input" type="text" placeholder="Player name" maxlength="20" value="${this.escapeHtml(this.playerName)}" />
        </div>
        <button id="btn-start">Start Race</button>
        <button id="btn-options">Options</button>
        <button id="btn-reset-all">Reset All</button>
      </div>
    `
  }

  private escapeHtml(text: string): string {
    const div = document.createElement('div')
    div.textContent = text
    return div.innerHTML
  }
}
