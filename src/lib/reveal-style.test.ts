import { test } from "node:test"
import assert from "node:assert/strict"
import { revealStyle } from "./reveal-style.ts"

test("revealStyle keeps the stagger index when a caller passes its own style", () => {
  assert.deepEqual(revealStyle(3, { color: "red" }), { color: "red", "--i": 3 })
  assert.deepEqual(revealStyle(2), { "--i": 2 })
})
