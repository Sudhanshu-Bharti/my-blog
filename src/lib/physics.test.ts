import { test } from "node:test"
import assert from "node:assert/strict"
import { Waves } from "./physics.ts"

test("a drop spreads outward as a ring and the water calms down again", () => {
  const w = new Waves(41, 41)
  w.drop(20, 20, 1)
  for (let i = 0; i < 8; i++) w.step()
  const centre = Math.abs(w.at(20, 20))
  const ring = Math.max(...Array.from({ length: 41 }, (_, x) => Math.abs(w.at(x, 20))).filter((_, x) => Math.abs(x - 20) >= 5))
  assert.ok(ring > 0.01, `ring ${ring}`)
  for (let i = 0; i < 600; i++) w.step()
  const energy = Array.from({ length: 41 * 41 }, (_, i) => Math.abs(w.h[i])).reduce((a, b) => a + b, 0)
  assert.ok(energy < 0.05, `energy ${energy}`)
  assert.ok(Number.isFinite(centre))
})

test("drops outside the grid are ignored, slope points downhill", () => {
  const w = new Waves(10, 10)
  w.drop(-5, 3, 1)
  w.drop(3, 99, 1)
  assert.equal(w.h.reduce((a, b) => a + Math.abs(b), 0), 0)
  w.h[5 * 10 + 6] = 1 // a bump to the right of (5,5)
  assert.ok(w.slope(5, 5) > 0)
})
