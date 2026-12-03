// Pure maths for the ASCII sea in the footer (see src/components/sea.tsx).

export type Ripple = { x: number; y: number; born: number; amp: number }

const RIPPLE_SPEED = 90 // px per second
const RIPPLE_LIFE = 2.6 // seconds
const RIPPLE_WIDTH = 14 // px, half-width of the travelling ring

/**
 * Wave density 0..1 for a cell at column x, row y (rows counted from the horizon) at time t (s).
 * Swell grows towards the shore, so the horizon reads calm and the bottom rows churn.
 */
export const waveAt = (x: number, y: number, rows: number, t: number): number => {
  const depth = y / Math.max(1, rows - 1) // 0 at horizon, 1 at shore
  const swell =
    Math.sin(x * 0.11 - t * 1.1 + y * 0.35) * 0.5 +
    Math.sin(x * 0.047 + t * 0.6 - y * 0.21) * 0.35 +
    Math.sin((x + y * 3) * 0.23 - t * 1.9) * 0.15
  const v = 0.42 + depth * 0.18 + swell * (0.08 + depth * 0.32)
  return Math.min(1, Math.max(0, v))
}

/** Signed contribution of one ripple at a point (px) and time (s); 0 once it has died out. */
export const rippleAt = (r: Ripple, px: number, py: number, now: number): number => {
  const age = now - r.born
  if (age < 0 || age > RIPPLE_LIFE) return 0
  const dist = Math.hypot(px - r.x, (py - r.y) * 1.6) // squashed: ripples on water look elliptical
  const off = dist - age * RIPPLE_SPEED
  if (Math.abs(off) > RIPPLE_WIDTH * 2) return 0
  const ring = Math.exp(-(off * off) / (2 * RIPPLE_WIDTH * RIPPLE_WIDTH))
  return r.amp * ring * Math.cos(off * 0.35) * (1 - age / RIPPLE_LIFE)
}

export const RIPPLE_LIFETIME = RIPPLE_LIFE

/** Glyph for a density; anything at or below 0 is open water (blank). */
export const seaGlyph = (d: number, ramp: string): string => {
  if (d <= 0) return ramp[0]
  return ramp[Math.min(ramp.length - 1, Math.round(d * (ramp.length - 1)))]
}

// An original little two-car train for the sea railway; "[]" are windows that light up after dusk.
const CAR = [" ______________________ ", "|  []  []  []  []  []  |", "|______________________|"]
const POLE = String.raw`           _/\_         `
export const TRAIN: string[] = [
  POLE + " " + " ".repeat(CAR[0].length),
  CAR[0] + " " + CAR[0],
  CAR[1] + " " + CAR[1],
  CAR[2] + "=" + CAR[2],
]

const GAP_COLS = 30 // empty water between passes

/** Left column of the train at time t (s): crosses left→right at `speed` cells/s, then loops after a gap. */
export const trainX = (t: number, cols: number, speed: number): number => {
  const w = TRAIN[0].length
  const period = cols + w + GAP_COLS
  const along = (((t * speed + cols * 0.4) % period) + period) % period // starts already partway across
  return along - w
}
