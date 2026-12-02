import { test } from "node:test"
import assert from "node:assert/strict"
import { byDateDesc, shortDate } from "./post-dates.ts"

const post = (date?: string) => ({ metadata: { date } })

test("byDateDesc puts newest first and undated last", () => {
  const sorted = [post("2024-01-02"), post(), post("2025-06-01"), post("not a date")].sort(byDateDesc)
  assert.deepEqual(sorted.map((p) => p.metadata.date), ["2025-06-01", "2024-01-02", undefined, "not a date"])
})

test("shortDate formats as lowercase 'mon yyyy' and tolerates junk", () => {
  assert.equal(shortDate("2025-03-04"), "mar 2025")
  assert.equal(shortDate(undefined), "")
  assert.equal(shortDate("not a date"), "")
})

test("readingTime rounds words at 220 wpm, minimum 1 min", async () => {
  const { readingTime } = await import("./post-dates.ts")
  assert.equal(readingTime("word ".repeat(1100)), "5 min")
  assert.equal(readingTime("tiny"), "1 min")
  assert.equal(readingTime("```js\ncode\n```\n" + "w ".repeat(440)), "2 min")
})

test("groupByYear keeps date order and puts undated posts last", async () => {
  const { groupByYear } = await import("./post-dates.ts")
  const groups = groupByYear([post("2026-11-22"), post("2025-07-22"), post("2025-06-19"), post()])
  assert.deepEqual(groups.map((g) => [g.year, g.posts.length]), [["2026", 1], ["2025", 2], ["", 1]])
})

test("adjacent returns newer and older neighbours of a slug", async () => {
  const { adjacent } = await import("./post-dates.ts")
  const list = [{ slug: "c", metadata: { date: "2026-01-01" } }, { slug: "a", metadata: { date: "2024-01-01" } }, { slug: "b", metadata: { date: "2025-01-01" } }]
  assert.deepEqual(adjacent(list, "b"), { newer: list[0], older: list[1] })
  assert.deepEqual(adjacent(list, "c"), { newer: undefined, older: list[2] })
  assert.deepEqual(adjacent(list, "zzz"), { newer: undefined, older: undefined })
})
