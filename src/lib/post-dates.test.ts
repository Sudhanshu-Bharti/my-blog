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
