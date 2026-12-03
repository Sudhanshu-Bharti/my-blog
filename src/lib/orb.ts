// Pure maths for the ASCII sun/moon drawn on the sky's cell grid (see src/components/sky.tsx).

type Point = { x: number; y: number }

/** cubic-bezier(.22,1,.36,1) — the site's single easing curve (--ease), solved for y at time t. */
export const easeOut = (t: number): number => {
  if (t <= 0) return 0
  if (t >= 1) return 1
  const [x1, y1, x2, y2] = [0.22, 1, 0.36, 1]
  const bez = (u: number, a: number, b: number) => 3 * (1 - u) * (1 - u) * u * a + 3 * (1 - u) * u * u * b + u * u * u
  let lo = 0, hi = 1, u = t
  for (let i = 0; i < 30; i++) {
    u = (lo + hi) / 2
    if (bez(u, x1, x2) < t) lo = u
    else hi = u
  }
  return bez(u, y1, y2)
}

/** Quadratic Bézier from a to b whose control point is the midpoint raised by `lift` px. */
export const arcPoint = (a: Point, b: Point, p: number, lift: number): Point => {
  const c = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - lift }
  const q = 1 - p
  return { x: q * q * a.x + 2 * q * p * c.x + p * p * b.x, y: q * q * a.y + 2 * q * p * c.y + p * p * b.y }
}

/**
 * Glyph for a cell at distance d (in orb radii) from the centre.
 * tone: 0 = core colour, 1 = body (blend 2nd→3rd stop by `mix`), 2 = halo. `hash` is a fixed 0..1 value per cell,
 * so the halo is a stable sparse ring rather than flicker.
 */
export const orbCell = (d: number, hash: number, ramp: string): { glyph: string; tone: 0 | 1 | 2; mix: number } | null => {
  const last = ramp.length - 1
  if (d <= 0.55) return { glyph: ramp[last], tone: 0, mix: 0 }
  if (d <= 1) {
    const k = 1 - (d - 0.55) / 0.45
    return { glyph: ramp[Math.max(0, Math.min(last - 1, Math.round(k * last)))], tone: 1, mix: 1 - k }
  }
  if (d <= 2 && hash < 0.5 * (2 - d)) return { glyph: d < 1.4 ? ":" : ".", tone: 2, mix: 1 }
  return null
}
