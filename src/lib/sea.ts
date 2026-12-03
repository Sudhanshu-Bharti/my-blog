// Pure maths for the contour sea in the footer (see src/components/sea.tsx).

/** Stroke that runs along a contour, from the field gradient (canvas y points down). */
export const edgeGlyph = (gx: number, gy: number): string => {
  const a = ((Math.atan2(gy, gx) % Math.PI) + Math.PI) % Math.PI
  if (a < Math.PI / 8 || a >= (7 * Math.PI) / 8) return "|"
  if (a < (3 * Math.PI) / 8) return "/"
  if (a < (5 * Math.PI) / 8) return "-"
  return "\\"
}

/**
 * Isoline renderer: a cell whose value sits on one of the levels (every `step`) gets a stroke along the line,
 * everything else stays open. The band widens with the slope so steep, tightly packed lines stay unbroken.
 */
export const contourGlyph = (v: number, step: number, gx: number, gy: number): string => {
  const slope = Math.hypot(gx, gy)
  if (slope < 1e-3) return " "
  const off = Math.abs(v / step - Math.round(v / step)) * step // distance to the nearest isoline
  return off <= Math.min(step * 0.45, 0.012 + slope * 0.08) ? edgeGlyph(gx, gy) : " "
}
