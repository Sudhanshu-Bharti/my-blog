// Ripple-tank physics for the footer sea (see src/components/sea.tsx).

/**
 * Ripple-tank water: a height field stepped with the discrete 2D wave equation
 * (h' = average of neighbours × 2 − previous, then damped). Classic, stable at this step size.
 */
export class Waves {
  h: Float32Array
  private prev: Float32Array
  readonly cols: number
  readonly rows: number
  readonly damping: number
  constructor(cols: number, rows: number, damping = 0.975) {
    this.cols = cols
    this.rows = rows
    this.damping = damping
    this.h = new Float32Array(cols * rows)
    this.prev = new Float32Array(cols * rows)
  }
  at(x: number, y: number): number {
    if (x < 0 || y < 0 || x >= this.cols || y >= this.rows) return 0
    return this.h[y * this.cols + x]
  }
  /** Push the surface down at a point (a stone, a finger, a wheel); amplitude ~0..2. */
  drop(x: number, y: number, amp: number, radius = 1) {
    x = Math.round(x)
    y = Math.round(y)
    for (let dy = -radius; dy <= radius; dy++)
      for (let dx = -radius; dx <= radius; dx++) {
        const px = x + dx, py = y + dy
        if (px < 1 || py < 1 || px >= this.cols - 1 || py >= this.rows - 1) continue
        const fall = 1 - Math.hypot(dx, dy) / (radius + 1)
        if (fall > 0) this.h[py * this.cols + px] -= amp * fall
      }
  }
  step() {
    const { cols, rows, h, prev, damping } = this
    for (let y = 1; y < rows - 1; y++)
      for (let x = 1; x < cols - 1; x++) {
        const i = y * cols + x
        prev[i] = ((h[i - 1] + h[i + 1] + h[i - cols] + h[i + cols]) / 2 - prev[i]) * damping
      }
    this.prev = h
    this.h = prev
  }
  /** Horizontal slope at a cell: positive when the surface rises to the right. */
  slope(x: number, y: number): number {
    return (this.at(x + 1, y) - this.at(x - 1, y)) / 2
  }
}
