import { test } from "node:test"
import assert from "node:assert/strict"
import { cellGlyph, edgeGlyph, seaGlyph, trainX } from "./sea.ts"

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
