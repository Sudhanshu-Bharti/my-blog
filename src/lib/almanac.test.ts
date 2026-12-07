import { test } from "node:test"
import assert from "node:assert/strict"
import { moonLit, moonPhase, orbAt } from "./almanac.ts"

test("orbAt rises on the left, peaks mid-arc and sets on the right, day and night", () => {
  assert.ok(orbAt(6).alt < 0.01 && orbAt(6).fx < 0.1)
  assert.ok(orbAt(12.5).alt > 0.99)
  assert.ok(orbAt(18.9).alt < 0.05 && orbAt(18.9).fx > 0.9)
  assert.ok(orbAt(0.5).alt > 0.99)
  assert.ok(orbAt(5.9).fx > 0.9)
})

test("moonPhase matches known full and new moons", () => {
  const near = (a: number, b: number) => Math.min(Math.abs(a - b), 1 - Math.abs(a - b)) < 0.03
  assert.ok(near(moonPhase(new Date("2024-01-25T17:54Z")), 0.5))
  assert.ok(near(moonPhase(new Date("2024-04-08T18:21Z")), 0))
})

test("moonLit lights the right side waxing, the left waning, all of it when full", () => {
  assert.equal(moonLit(0.5, 0, 0.25), true)
  assert.equal(moonLit(-0.5, 0, 0.25), false)
  assert.equal(moonLit(-0.5, 0, 0.75), true)
  assert.equal(moonLit(-0.9, 0, 0.499), true)
  assert.equal(moonLit(0.9, 0, 0.01), false)
})
