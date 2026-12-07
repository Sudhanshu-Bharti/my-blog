import { test } from "node:test"
import assert from "node:assert/strict"
import { firstTrack } from "./now-playing.ts"

test("firstTrack reads the newest listen, and nothing playing is null", () => {
  const body = { payload: { listens: [{ track_metadata: { track_name: "Some Resolve", artist_name: "Röyksopp" } }] } }
  assert.deepEqual(firstTrack(body, true), { title: "Some Resolve", artist: "Röyksopp", live: true })
  assert.equal(firstTrack({ payload: { listens: [] } }, true), null)
  assert.equal(firstTrack({}, false), null)
})
