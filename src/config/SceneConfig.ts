export default class SceneConfig {
  // ─── Tron Color Palette ────────────────────────────────────────
  // Deep-space background — near-black with a hint of blue
  static readonly bgColor: number = 0x020318
  static readonly fogColor: number = 0x020318

  // Grid colors — bright neon cyan / electric blue
  static readonly gridColor: number = 0x00eeff
  static readonly gridColorSecondary: number = 0x0066cc

  // Walls — subtle blue-violet
  static readonly wallColor: number = 0x3344aa

  // Cycle body — deep indigo with cyan emissive glow
  static readonly cycleBodyColor: number = 0x003366
  static readonly cycleEmissiveColor: number = 0x0088cc
  static readonly cycleEmissiveIntensity: number = 0.6
  static readonly cycleHeadlightColor: number = 0x00ffff
  static readonly cycleGlowColor: number = 0x00ccff

  // Trail — bright cyan with alpha glow
  static readonly trailColor: number = 0x00ffff
  static readonly trailGlowColor: number = 0x00eeff
  static readonly trailOpacity: number = 0.85
  static readonly trailGlowOpacity: number = 0.35

  // Bot trail colors — classic Tron neon palette
  static readonly botTrailColor: number[] = [0xff3333, 0x33ff33, 0xffcc00]

  // UI neon accents
  static readonly uiAccentColor: string = '#00eeff'
  static readonly uiAccentGlow: string = 'rgba(0, 238, 255, 0.5)'
  static readonly uiDarkFill: string = 'rgba(2, 3, 24, 0.75)'
  static readonly uiButtonText: string = '#00eeff'
  static readonly uiButtonBorder: string = '#00eeff'
  static readonly uiButtonHoverGlow: string = 'rgba(0, 238, 255, 0.4)'

  // Lighting
  static readonly ambientLightColor: number = 0x1a1a3e
  static readonly ambientLightIntensity: number = 0.35
  static readonly directionalLightColor: number = 0x8888ff
  static readonly directionalLightIntensity: number = 0.4

  // Fog
  static readonly fogNear: number = 40
  static readonly fogFar: number = 180

  // Bloom post-processing
  static readonly bloomStrength: number = 1.2
  static readonly bloomRadius: number = 4
  static readonly bloomThreshold: number = 0.15
  static readonly bloomResolution: number = 256
}
