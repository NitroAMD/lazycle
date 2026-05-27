export default class UIManager {
  private hudElement: HTMLElement | null
  private menuElement: HTMLElement | null

  constructor() {
    this.hudElement = document.getElementById('hud')
    this.menuElement = document.getElementById('menu-overlay')

    this.bindEvents()
  }

  private bindEvents(): void {
    this.menuElement?.addEventListener('click', (event) => this.handleClick(event))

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
    this.showHUD()
    window.dispatchEvent(new CustomEvent('game-start'))
  }

  showOptions(): void {
    const content = document.getElementById('menu-content')
    if (!content) return

    content.innerHTML = `
      <h1>Options</h1>
      <p>Controls & Setup</p>
      <div id="menu-buttons">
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
      this.startGame()
      return
    }

    if (target.id === 'btn-options') {
      this.showOptions()
      return
    }

    if (target.id === 'btn-options-back') {
      this.renderMainMenu()
    }
  }

  private renderMainMenu(): void {
    const content = document.getElementById('menu-content')
    if (!content) return

    content.innerHTML = `
      <h1>LAZYCLE</h1>
      <p class="tagline">a fast-paced lightcycle game inspired by classic Tron-like gameplay</p>
      <div id="menu-buttons">
        <button id="btn-start">Start Race</button>
        <button id="btn-options">Options</button>
      </div>
    `
  }
}
