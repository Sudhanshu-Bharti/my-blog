import { test } from "node:test"
import assert from "node:assert/strict"
import { contourGlyph, edgeGlyph } from "./sea.ts"
import { scrollLabel } from "./status.ts"

test("edgeGlyph follows the contour direction (canvas y points down)", () => {
  assert.equal(edgeGlyph(1, 0), "|")
  assert.equal(edgeGlyph(0, 1), "-")
  assert.equal(edgeGlyph(1, 1), "/")
  assert.equal(edgeGlyph(1, -1), "\\")
})

test("contourGlyph draws a stroke only on the isolines, oriented along them", () => {
  // value 0.5 sits exactly on the 0.5 isoline (step 0.25); gradient pointing down -> a horizontal stroke
  assert.equal(contourGlyph(0.5, 0.25, 0, 1), "-")
  // halfway between two isolines -> open water
  assert.equal(contourGlyph(0.625, 0.25, 0, 1), " ")
  // a crest/flat spot with no slope never draws
  assert.equal(contourGlyph(0.5, 0.25, 0, 0), " ")
  // the stroke band widens with slope so steep contours stay unbroken
  assert.equal(contourGlyph(0.54, 0.25, 0, 0.6), "-")
})

test("scrollLabel reads like vim: Top, Bot, or a percentage", () => {
  assert.equal(scrollLabel(0, 1000), "Top")
  assert.equal(scrollLabel(1000, 1000), "Bot")
  assert.equal(scrollLabel(420, 1000), "42%")
  assert.equal(scrollLabel(0, 0), "All")
})
