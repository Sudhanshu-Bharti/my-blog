// Pure maths for the footer sea (see src/components/sea.tsx).

/** Stroke for a swell line that moves `dy` px down over a cell `w` px wide (canvas y points down). */
export const swellGlyph = (dy: number, w: number): string => (Math.abs(dy) < w * 0.4 ? "-" : dy > 0 ? "\\" : "/")
