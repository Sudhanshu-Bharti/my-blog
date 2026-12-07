import { test } from "node:test"
import assert from "node:assert/strict"
import { starMap, type ContributionDay } from "./contributions.ts"
import { mixFor } from "./sound.ts"

const day = (date: string, count: number): ContributionDay => ({ date, count, level: count ? 1 : 0 })

test("starMap keeps only the past year's active days and links streaks", () => {
  const stars = starMap(
    [day("2025-01-01", 5), day("2026-11-01", 2), day("2026-11-02", 3), day("2026-11-03", 0), day("2026-11-05", 1), day("2026-12-31", 9)],
    new Date("2026-12-08T00:00Z"),
  )
  assert.deepEqual(stars.map((s) => s.date), ["2026-11-01", "2026-11-02", "2026-11-05"])
  assert.deepEqual(stars.map((s) => s.linked), [false, true, false])
  assert.ok(stars.every((s) => s.x > 0 && s.x < 1 && s.y >= 0 && s.y < 1))
  assert.deepEqual(starMap([]), [])
})

test("mixFor: wind up high, waves at the bottom, crickets only at night", () => {
  assert.ok(mixFor("light", 0).wind > mixFor("light", 1).wind)
  assert.ok(mixFor("light", 1).waves > mixFor("light", 0).waves)
  assert.equal(mixFor("light", 0).crickets, 0)
  assert.ok(mixFor("dark", 0).crickets > 0)
  assert.equal(mixFor("dark", 0).birds, 0)
})
