import { describe, expect, it } from 'vitest'
import AudioManager from '../../src/audio/AudioManager'

describe('AudioManager', () => {
  it('tracks readiness after init', () => {
    const audio = new AudioManager()
    expect(audio.isReady()).toBe(false)

    audio.init()
    expect(audio.isReady()).toBe(true)
  })

  it('stores and clamps start music volume', () => {
    const audio = new AudioManager()

    audio.setVolume('start-music', 0.35)
    expect(audio.getVolume('start-music')).toBeCloseTo(0.35)

    audio.setVolume('start-music', 3)
    expect(audio.getVolume('start-music')).toBe(1)

    audio.setVolume('start-music', -1)
    expect(audio.getVolume('start-music')).toBe(0)
  })
})
