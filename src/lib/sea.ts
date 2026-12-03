// Pure maths for the ASCII sea railway in the footer (see src/components/sea.tsx).

export type Ripple = { x: number; y: number; born: number; amp: number }

const RIPPLE_SPEED = 90 // px per second
const RIPPLE_LIFE = 2.6 // seconds
const RIPPLE_WIDTH = 14 // px, half-width of the travelling ring
export const RIPPLE_LIFETIME = RIPPLE_LIFE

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

/** Glyph for a density; anything at or below 0 is blank. */
export const seaGlyph = (d: number, ramp: string): string => {
  if (d <= 0) return ramp[0]
  return ramp[Math.min(ramp.length - 1, Math.round(d * (ramp.length - 1)))]
}

/** Stroke that runs along a contour, from the brightness gradient (canvas y points down). */
export const edgeGlyph = (gx: number, gy: number): string => {
  const a = ((Math.atan2(gy, gx) % Math.PI) + Math.PI) % Math.PI
  if (a < Math.PI / 8 || a >= (7 * Math.PI) / 8) return "|"
  if (a < (3 * Math.PI) / 8) return "/"
  if (a < (5 * Math.PI) / 8) return "-"
  return "\\"
}

export const RAMP = " .:+*ox%#@" // the sky's own ramp (SKY_RAMP), so sea and sky share one texture
const EDGE_AT = 0.28

/** Devault-style "classic" mapping: contour strokes where the image has edges, brightness-mapped density elsewhere. */
export const cellGlyph = (density: number, gx: number, gy: number): string => {
  if (density > 0.12 && Math.hypot(gx, gy) > EDGE_AT) return edgeGlyph(gx, gy)
  return seaGlyph(density < 0.06 ? 0 : density, RAMP)
}

const TRAIN_GAP = 260 // px of empty track between passes

/** Left edge (px) of a train `len` px long at time t (s): crosses left→right at `speed` px/s, then loops. */
export const trainX = (t: number, width: number, len: number, speed: number): number => {
  const period = width + len + TRAIN_GAP
  const along = (((t * speed + width * 0.45) % period) + period) % period // starts already partway across
  return along - len
}
