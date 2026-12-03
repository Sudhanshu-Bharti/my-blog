import { test } from "node:test"
import assert from "node:assert/strict"
import { braille, Waves, floatStep } from "./physics.ts"

test("braille packs a 2x4 block of dots into the Unicode braille cell", () => {
  const none = [0, 0, 0, 0, 0, 0, 0, 0]
  assert.equal(braille(none), "⠀")
  assert.equal(braille([1, 1, 1, 1, 1, 1, 1, 1]), "⣿")
  // order: column-major per row — [ (0,0) (1,0) (0,1) (1,1) (0,2) (1,2) (0,3) (1,3) ]
  assert.equal(braille([1, 0, 0, 0, 0, 0, 0, 0]), "⠁") // top-left dot 1
  assert.equal(braille([0, 1, 0, 0, 0, 0, 0, 0]), "⠈") // top-right dot 4
  assert.equal(braille([0, 0, 0, 0, 0, 0, 1, 0]), "⡀") // bottom-left dot 7
  assert.equal(braille([0, 0, 0, 0, 0, 0, 0, 1]), "⢀") // bottom-right dot 8
})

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

test("a floater slides down the slope, keeps moving a little, and is damped", () => {
  const f = { x: 10, v: 0 }
  floatStep(f, 0.5, 1 / 24) // positive slope = surface higher to the right -> pushed left
  assert.ok(f.v < 0)
  const v1 = Math.abs(f.v)
  for (let i = 0; i < 200; i++) floatStep(f, 0, 1 / 24)
  assert.ok(Math.abs(f.v) < v1 / 10)
})
