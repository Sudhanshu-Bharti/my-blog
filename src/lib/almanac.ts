// Where the sun or moon stands over New Delhi, and how much of the moon is lit (see src/components/sky.tsx).

/** Fraction across the sky (0 left, 1 right) and altitude (0 horizon, 1 zenith): the sun crosses 6h–19h, the moon 19h–6h. */
export const orbAt = (hour: number): { fx: number; alt: number } => {
  const day = hour >= 6 && hour < 19
  const p = day ? (hour - 6) / 13 : ((hour - 19 + 24) % 24) / 11
  return { fx: 0.08 + 0.84 * p, alt: Math.sin(Math.PI * p) }
}

const SYNODIC = 29.530588853
const NEW_MOON = Date.UTC(2000, 0, 6, 18, 14) / 864e5

/** Age of the moon as a fraction of its cycle: 0 new, 0.25 first quarter, 0.5 full. Mean cycle, right to about half a day. */
export const moonPhase = (d: Date = new Date()): number => {
  const c = (d.getTime() / 864e5 - NEW_MOON) / SYNODIC
  return c - Math.floor(c)
}

/** Is the point (u, v) of the unit disc sunlit? Seen from the northern hemisphere, so a waxing moon is lit on the right. */
export const moonLit = (u: number, v: number, phase: number): boolean => {
  const edge = Math.cos(2 * Math.PI * phase) * Math.sqrt(Math.max(0, 1 - v * v))
  return phase < 0.5 ? u > edge : u < -edge
}
