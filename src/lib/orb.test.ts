import { test } from "node:test"
import assert from "node:assert/strict"
import { arcPoint, easeOut, orbCell } from "./orb.ts"

const RAMP = ".:+*ox%#@"

test("easeOut matches --ease cubic-bezier(.22,1,.36,1) at the ends and is front-loaded", () => {
  assert.equal(easeOut(0), 0)
  assert.equal(easeOut(1), 1)
  assert.ok(easeOut(0.25) > 0.6, `easeOut(0.25)=${easeOut(0.25)}`)
  assert.ok(easeOut(0.5) < easeOut(0.75))
})

test("arcPoint starts and ends at the endpoints and lifts in the middle", () => {
  const a = { x: 0, y: 200 }, b = { x: 100, y: 200 }
  assert.deepEqual(arcPoint(a, b, 0, 120), a)
  assert.deepEqual(arcPoint(a, b, 1, 120), b)
  const mid = arcPoint(a, b, 0.5, 120)
  assert.equal(mid.x, 50)
  assert.equal(mid.y, 140) // quadratic Bézier: halfway reaches half the control-point lift
})

test("orbCell: dense core, ramp body, sparse deterministic halo, nothing beyond 2R", () => {
  assert.equal(orbCell(0.2, 0.9, RAMP)?.glyph, "@")
  assert.equal(orbCell(0.2, 0.9, RAMP)?.tone, 0)
  const body = orbCell(0.9, 0.9, RAMP)
  assert.ok(body && RAMP.indexOf(body.glyph) < RAMP.length - 1 && body.tone > 0)
  assert.equal(orbCell(1.5, 0.99, RAMP), null) // hash above threshold 0.25 -> empty
  assert.ok([".", ":"].includes(orbCell(1.5, 0.1, RAMP)?.glyph ?? ""))
  assert.equal(orbCell(1.5, 0.1, RAMP)?.tone, 2)
  assert.equal(orbCell(2.01, 0, RAMP), null)
})
