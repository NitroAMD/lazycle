export default class AudioManager {
  private initialized: boolean

  constructor() {
    this.initialized = false
  }

  init(): void {
    this.initialized = true
  }

  /** Check if audio is ready (no files needed for single-player) */
  isReady(): boolean {
    return this.initialized
  }

  /** Placeholder — sound files not available in single-player mode */
  play(_name: string): void {
    // No-op: sound files are not included
  }

  stop(_name: string): void {
    // No-op
  }

  setVolume(_name: string, _volume: number): void {
    // No-op
  }

  getVolume(_name: string): number {
    return 0
  }
}
