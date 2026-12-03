import { test } from "node:test"
import assert from "node:assert/strict"
import { rippleAt, seaGlyph, waveAt } from "./sea.ts"

test("waveAt stays in 0..1 and moves over time", () => {
  let changed = false
  for (let x = 0; x < 200; x += 13) for (let y = 0; y < 30; y += 3) {
    const a = waveAt(x, y, 30, 0), b = waveAt(x, y, 30, 1.5)
    assert.ok(a >= 0 && a <= 1, `${a}`)
    if (Math.abs(a - b) > 0.01) changed = true
  }
  assert.ok(changed)
})

test("waveAt is calmer near the horizon (top rows) than near the shore (bottom rows)", () => {
  const spread = (y: number) => {
    const v = Array.from({ length: 200 }, (_, x) => waveAt(x, y, 30, 0.7))
    return Math.max(...v) - Math.min(...v)
  }
  assert.ok(spread(1) < spread(28))
})

test("rippleAt peaks on the travelling ring and fades with age", () => {
  const r = { x: 0, y: 0, born: 0, amp: 1 }
  const onRing = rippleAt(r, 20, 0, 20 / 90) // ring speed 90 px/s
  const offRing = rippleAt(r, 80, 0, 20 / 90)
  const later = rippleAt(r, 180, 0, 2)
  assert.ok(onRing > 0.5, `${onRing}`)
  assert.ok(Math.abs(offRing) < 0.05, `${offRing}`)
  assert.ok(Math.abs(later) < onRing / 3, `${later}`)
  assert.equal(rippleAt(r, 10, 0, 5), 0) // dead after its lifetime
})

test("seaGlyph maps density onto the ramp, blanks the calmest water", () => {
  assert.equal(seaGlyph(0, " .:-=+*#%@"), " ")
  assert.equal(seaGlyph(1, " .:-=+*#%@"), "@")
  assert.equal(seaGlyph(1.7, " .:-=+*#%@"), "@")
  assert.equal(seaGlyph(-0.3, " .:-=+*#%@"), " ")
})

test("TRAIN rows are all the same width and include lit windows", async () => {
  const { TRAIN } = await import("./sea.ts")
  assert.ok(TRAIN.length >= 3)
  assert.ok(TRAIN.every((r) => r.length === TRAIN[0].length))
  assert.ok(TRAIN.join("").includes("[]"))
})

test("trainX enters from the left, crosses, and loops", async () => {
  const { trainX, TRAIN } = await import("./sea.ts")
  const w = TRAIN[0].length, cols = 100, speed = 4
  const xs = Array.from({ length: 400 }, (_, i) => trainX(i * 0.25, cols, speed))
  assert.ok(Math.min(...xs) <= -w + 1, "starts fully off-screen left")
  assert.ok(Math.max(...xs) >= cols - 1, "leaves fully off-screen right")
  const period = (cols + w + 30) / speed
  assert.equal(Math.round(trainX(3, cols, speed)), Math.round(trainX(3 + period, cols, speed)))
})
