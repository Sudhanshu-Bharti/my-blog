import { test } from "node:test"
import assert from "node:assert/strict"
import { swellGlyph } from "./sea.ts"
import { scrollLabel } from "./status.ts"

test("swellGlyph follows the slope of the line (canvas y points down)", () => {
  assert.equal(swellGlyph(0, 6), "-")
  assert.equal(swellGlyph(5, 6), "\\")
  assert.equal(swellGlyph(-5, 6), "/")
})

test("scrollLabel reads like vim: Top, Bot, or a percentage", () => {
  assert.equal(scrollLabel(0, 1000), "Top")
  assert.equal(scrollLabel(1000, 1000), "Bot")
  assert.equal(scrollLabel(420, 1000), "42%")
  assert.equal(scrollLabel(0, 0), "All")
})
