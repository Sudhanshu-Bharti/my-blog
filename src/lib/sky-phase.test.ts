import { test } from "node:test"
import assert from "node:assert/strict"
import { istHour, phaseForHour } from "./sky-phase.ts"

test("phaseForHour maps IST hours to day, dusk and night", () => {
  assert.equal(phaseForHour(5), "dark")
  assert.equal(phaseForHour(6), "light")
  assert.equal(phaseForHour(16), "light")
  assert.equal(phaseForHour(17), "sunset")
  assert.equal(phaseForHour(18), "sunset")
  assert.equal(phaseForHour(19), "dark")
  assert.equal(phaseForHour(23), "dark")
})

test("istHour converts to Asia/Kolkata", () => {
  assert.equal(istHour(new Date("2026-01-01T00:30:00Z")), 6)
})

test("istDigits gives IST HHMM for the odometer clock", async () => {
  const { istDigits } = await import("./sky-phase.ts")
  assert.equal(istDigits(new Date("2026-01-01T00:30:00Z")), "0600")
  assert.equal(istDigits(new Date("2026-01-01T18:29:00Z")), "2359")
})

test("the shipped PHASE_SCRIPT agrees with phaseForHour at every IST hour", async () => {
  const vm = await import("node:vm")
  const { PHASE_SCRIPT } = await import("./sky-phase.ts")
  for (let h = 0; h < 24; h++) {
    const at = new Date(Date.UTC(2026, 0, 1, h, 0) - 330 * 60_000) // IST hour h
    const RealDate = Date
    class FixedDate extends RealDate { constructor(...a: unknown[]) { super(...((a.length ? a : [at.getTime()]) as [number])) } }
    const html = { dataset: {} as Record<string, string> }
    vm.runInNewContext(PHASE_SCRIPT, { Date: FixedDate, Intl, Number, document: { documentElement: html } })
    assert.equal(html.dataset.sky, phaseForHour(istHour(at)), `IST hour ${h}`)
  }
})
