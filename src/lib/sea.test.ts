import { test } from "node:test"
import assert from "node:assert/strict"
import { cellGlyph, edgeGlyph, rippleAt, seaGlyph, trainX } from "./sea.ts"

test("rippleAt peaks on the travelling ring and fades with age", () => {
  const r = { x: 0, y: 0, born: 0, amp: 1 }
  const onRing = rippleAt(r, 20, 0, 20 / 90) // ring speed 90 px/s
  const offRing = rippleAt(r, 80, 0, 20 / 90)
  const later = rippleAt(r, 180, 0, 2)
  assert.ok(onRing > 0.5, `${onRing}`)
  assert.ok(Math.abs(offRing) < 0.05, `${offRing}`)
  assert.ok(Math.abs(later) < onRing / 3, `${later}`)
  assert.equal(rippleAt(r, 10, 0, 5), 0)
})

test("seaGlyph maps density onto the ramp, blanks the calmest water", () => {
  assert.equal(seaGlyph(0, " .:-=+*#%@"), " ")
  assert.equal(seaGlyph(1, " .:-=+*#%@"), "@")
  assert.equal(seaGlyph(1.7, " .:-=+*#%@"), "@")
  assert.equal(seaGlyph(-0.3, " .:-=+*#%@"), " ")
})

test("edgeGlyph follows the contour direction (canvas y points down)", () => {
  assert.equal(edgeGlyph(1, 0), "|") // brightness changes left→right: a vertical edge
  assert.equal(edgeGlyph(0, 1), "-") // changes top→bottom: a horizontal edge
  assert.equal(edgeGlyph(1, 1), "/")
  assert.equal(edgeGlyph(1, -1), "\\")
  assert.equal(edgeGlyph(-1, 0), "|")
})

test("cellGlyph prefers an edge stroke on strong contours, density elsewhere", () => {
  assert.equal(cellGlyph(0.5, 0.6, 0), "|")
  assert.notEqual(cellGlyph(0.5, 0.05, 0), "|")
  assert.equal(cellGlyph(0.02, 0, 0), " ")
  assert.equal(cellGlyph(0.95, 0.01, 0.01), "@")
})

test("trainX enters from the left, crosses, and loops (px)", () => {
  const width = 1200, len = 420, speed = 40
  const xs = Array.from({ length: 800 }, (_, i) => trainX(i * 0.25, width, len, speed))
  assert.ok(Math.min(...xs) <= -len + 10)
  assert.ok(Math.max(...xs) >= width - 10)
  const period = (width + len + 260) / speed
  assert.ok(Math.abs(trainX(3, width, len, speed) - trainX(3 + period, width, len, speed)) < 1e-6)
})
