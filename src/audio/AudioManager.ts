export default class AudioManager {
  private initialized: boolean
  private menuTrack: {
    context: AudioContext
    masterGain: GainNode
    leadOscillator: OscillatorNode
    leadFilter: BiquadFilterNode
    leadGain: GainNode
    bassOscillator: OscillatorNode
    bassFilter: BiquadFilterNode
    bassGain: GainNode
    schedulerId: number | null
    stepIndex: number
    started: boolean
  } | null
  private volumes: Record<string, number>

  constructor() {
    this.initialized = false
    this.menuTrack = null
    this.volumes = {
      'start-music': 0.12,
    }
  }

  init(): void {
    this.initialized = true
  }

  /** Check if audio is ready (no files needed for single-player) */
  isReady(): boolean {
    return this.initialized
  }

  play(name: string): void {
    if (!this.initialized) return
    if (name !== 'start-music') return

    const track = this.ensureMenuTrack()
    if (!track) return

    if (!track.started) {
      track.leadOscillator.start()
      track.bassOscillator.start()
      track.started = true
    }

    if (track.context.state === 'suspended') {
      void track.context.resume()
    }

    this.startMenuSequencer(track)

    track.masterGain.gain.setTargetAtTime(
      this.getVolume('start-music'),
      track.context.currentTime,
      0.08
    )
  }

  stop(name: string): void {
    if (name !== 'start-music') return
    if (!this.menuTrack) return

    const { context, masterGain } = this.menuTrack
    this.stopMenuSequencer()
    masterGain.gain.setTargetAtTime(0, context.currentTime, 0.06)
  }

  setVolume(name: string, volume: number): void {
    const clamped = Math.max(0, Math.min(1, volume))
    this.volumes[name] = clamped

    if (name === 'start-music' && this.menuTrack) {
      this.menuTrack.masterGain.gain.setTargetAtTime(
        clamped,
        this.menuTrack.context.currentTime,
        0.05
      )
    }
  }

  getVolume(name: string): number {
    return this.volumes[name] ?? 0
  }

  private ensureMenuTrack(): AudioManager['menuTrack'] {
    if (this.menuTrack) return this.menuTrack

    const AudioContextCtor = this.getAudioContextConstructor()
    if (!AudioContextCtor) return null

    const context = new AudioContextCtor()
    const masterGain = context.createGain()
    masterGain.gain.value = 0
    masterGain.connect(context.destination)

    const leadOscillator = context.createOscillator()
    leadOscillator.type = 'triangle'
    leadOscillator.frequency.value = 329.63

    const leadFilter = context.createBiquadFilter()
    leadFilter.type = 'lowpass'
    leadFilter.frequency.value = 1500
    leadFilter.Q.value = 0.8

    const leadGain = context.createGain()
    leadGain.gain.value = 0.0001

    leadOscillator.connect(leadFilter)
    leadFilter.connect(leadGain)
    leadGain.connect(masterGain)

    const bassOscillator = context.createOscillator()
    bassOscillator.type = 'sine'
    bassOscillator.frequency.value = 98

    const bassFilter = context.createBiquadFilter()
    bassFilter.type = 'lowpass'
    bassFilter.frequency.value = 700
    bassFilter.Q.value = 0.7

    const bassGain = context.createGain()
    bassGain.gain.value = 0.0001

    bassOscillator.connect(bassFilter)
    bassFilter.connect(bassGain)
    bassGain.connect(masterGain)

    this.menuTrack = {
      context,
      masterGain,
      leadOscillator,
      leadFilter,
      leadGain,
      bassOscillator,
      bassFilter,
      bassGain,
      schedulerId: null,
      stepIndex: 0,
      started: false,
    }

    return this.menuTrack
  }

  private startMenuSequencer(track: NonNullable<AudioManager['menuTrack']>): void {
    if (track.schedulerId !== null) return
    track.stepIndex = 0
    this.applyMenuStep(track)
    track.schedulerId = window.setInterval(() => {
      this.applyMenuStep(track)
    }, 210)
  }

  private stopMenuSequencer(): void {
    if (!this.menuTrack) return
    if (this.menuTrack.schedulerId === null) return
    window.clearInterval(this.menuTrack.schedulerId)
    this.menuTrack.schedulerId = null
  }

  private applyMenuStep(track: NonNullable<AudioManager['menuTrack']>): void {
    const leadPattern: Array<number | null> = [
      64, null, 67, null,
      71, null, 67, null,
      62, null, 65, null,
      69, null, 65, null,
    ]
    const bassPattern: Array<number | null> = [
      36, null, 36, null,
      38, null, 38, null,
      33, null, 33, null,
      35, null, 35, null,
    ]

    const step = track.stepIndex % leadPattern.length
    const now = track.context.currentTime
    const leadMidi = leadPattern[step]
    const bassMidi = bassPattern[step]

    if (leadMidi !== null) {
      track.leadOscillator.frequency.setTargetAtTime(
        this.midiToFrequency(leadMidi),
        now,
        0.012
      )
      track.leadGain.gain.cancelScheduledValues(now)
      track.leadGain.gain.setValueAtTime(0.0001, now)
      track.leadGain.gain.linearRampToValueAtTime(0.045, now + 0.018)
      track.leadGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16)
    } else {
      track.leadGain.gain.setTargetAtTime(0.0001, now, 0.01)
    }

    if (bassMidi !== null) {
      track.bassOscillator.frequency.setTargetAtTime(
        this.midiToFrequency(bassMidi),
        now,
        0.02
      )
      track.bassGain.gain.cancelScheduledValues(now)
      track.bassGain.gain.setValueAtTime(0.0001, now)
      track.bassGain.gain.linearRampToValueAtTime(0.06, now + 0.025)
      track.bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24)
    } else {
      track.bassGain.gain.setTargetAtTime(0.0001, now, 0.02)
    }

    track.stepIndex += 1
  }

  private midiToFrequency(midi: number): number {
    return 440 * Math.pow(2, (midi - 69) / 12)
  }

  private getAudioContextConstructor():
  | (new () => AudioContext)
  | null {
    if (typeof window === 'undefined') return null

    const audioWindow = window as Window & {
      webkitAudioContext?: new () => AudioContext
    }

    return window.AudioContext ?? audioWindow.webkitAudioContext ?? null
  }
}
