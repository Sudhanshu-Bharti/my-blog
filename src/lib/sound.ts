import type { SkyPhase } from "./sky-phase.ts"

// The site's ambience, synthesised in the browser so there are no audio files to load.

export type Mix = { wind: number; waves: number; birds: number; crickets: number }

/** What you hear at a phase and scroll depth (0 = in the sky, 1 = at the sea). */
export const mixFor = (phase: SkyPhase, depth: number): Mix => ({
  wind: 0.04 + 0.2 * (1 - depth),
  waves: 0.5 * depth * depth,
  birds: phase === "dark" ? 0 : (phase === "light" ? 0.05 : 0.025) * (1 - 0.7 * depth),
  crickets: phase === "dark" ? 0.014 * (1 - 0.6 * depth) : 0,
})

export type Ambience = { mix: (m: Mix) => void; pause: (paused: boolean) => void; stop: () => void }

/** Starts silent and fades in. Must be called from a click or key press, or the browser keeps it muted. */
export function startAmbience(): Ambience {
  const ctx = new AudioContext()
  const master = ctx.createGain()
  master.gain.value = 0
  master.gain.setTargetAtTime(0.8, ctx.currentTime, 0.8)
  master.connect(ctx.destination)

  const noise = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate)
  const data = noise.getChannelData(0)
  let brown = 0
  for (let i = 0; i < data.length; i++) {
    brown = (brown + 0.02 * (Math.random() * 2 - 1)) / 1.02
    data[i] = brown * 3.5
  }

  const gain = (value: number, to: AudioNode) => {
    const g = ctx.createGain()
    g.gain.value = value
    g.connect(to)
    return g
  }
  const osc = (type: OscillatorType, freq: number, to: AudioNode | AudioParam) => {
    const o = ctx.createOscillator()
    o.type = type
    o.frequency.value = freq
    o.connect(to as AudioNode)
    o.start()
    return o
  }
  /** Sway a param around its value: `depth` either way, `hz` times a second. */
  const sway = (param: AudioParam, hz: number, depth: number) => {
    const g = ctx.createGain()
    g.gain.value = depth
    g.connect(param)
    osc("sine", hz, g)
  }
  const hiss = (type: BiquadFilterType, freq: number, to: AudioNode) => {
    const src = ctx.createBufferSource()
    src.buffer = noise
    src.loop = true
    const f = ctx.createBiquadFilter()
    f.type = type
    f.frequency.value = freq
    src.connect(f).connect(to)
    src.start(0, Math.random() * 6)
    return f
  }

  const out = { wind: gain(0, master), waves: gain(0, master), birds: gain(0, master), crickets: gain(0, master) }

  sway(hiss("bandpass", 420, out.wind).frequency, 0.07, 180)

  const breaker = gain(0.55, out.waves)
  sway(breaker.gain, 0.11, 0.45)
  hiss("lowpass", 900, breaker)

  // crickets: a high tone chopped fast into trills, and slowly into calls
  const call = gain(0.5, out.crickets)
  sway(call.gain, 0.7, 0.5)
  const trill = gain(0.5, call)
  sway(trill.gain, 24, 0.5)
  osc("sine", 4300, trill)

  const chirp = () => {
    if (ctx.state !== "running" || out.birds.gain.value < 0.005) return
    const base = 2300 + Math.random() * 1100
    const notes = 2 + ((Math.random() * 3) | 0)
    for (let n = 0; n < notes; n++) {
      const t = ctx.currentTime + n * 0.16
      const env = gain(0, out.birds)
      const o = osc("sine", base, env)
      o.frequency.setValueAtTime(base, t)
      o.frequency.exponentialRampToValueAtTime(base * 1.35, t + 0.09)
      env.gain.setValueAtTime(0, t)
      env.gain.linearRampToValueAtTime(1, t + 0.02)
      env.gain.exponentialRampToValueAtTime(0.001, t + 0.12)
      o.stop(t + 0.14)
      o.onended = () => env.disconnect()
    }
  }
  const chirps = setInterval(() => Math.random() < 0.55 && chirp(), 1800)

  return {
    mix: (m) => {
      for (const k of ["wind", "waves", "birds", "crickets"] as const) out[k].gain.setTargetAtTime(m[k], ctx.currentTime, 0.4)
    },
    pause: (paused) => void (paused ? ctx.suspend() : ctx.resume()),
    stop: () => {
      clearInterval(chirps)
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.15)
      setTimeout(() => ctx.close(), 700)
    },
  }
}
