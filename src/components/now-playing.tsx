"use client"

import { useEffect, useState } from "react"
import { getCover, getTrack, type Cover, type Track } from "@/lib/now-playing"

const POLL_MS = 30_000

export function NowPlaying() {
  const [track, setTrack] = useState<Track | null>(null)
  const [cover, setCover] = useState<Cover | null>(null)
  const [status, setStatus] = useState("listening…")
  const { title, artist } = track ?? {}

  useEffect(() => {
    let gone = false
    const poll = async () => {
      if (document.hidden) return
      try {
        const next = await getTrack()
        if (gone) return
        setTrack(next)
        setStatus("not playing right now")
      } catch {
        if (gone) return
        setTrack((t) => t && { ...t, live: false }) // keep the last song, but stop claiming it is playing
        setStatus("music unavailable")
      }
    }
    poll()
    const id = setInterval(poll, POLL_MS)
    document.addEventListener("visibilitychange", poll)
    return () => {
      gone = true
      clearInterval(id)
      document.removeEventListener("visibilitychange", poll)
    }
  }, [])

  useEffect(() => {
    if (!title || !artist) return
    let gone = false
    setCover(null)
    getCover({ title, artist, live: false }).then((c) => !gone && setCover(c), () => {}) // no cover: the title still shows
    return () => {
      gone = true
    }
  }, [title, artist])

  if (!track) return <p className="mono" style={{ color: "var(--faint)" }}>{status}</p>

  return (
    <a className="now-playing" href={cover?.url} target="_blank" rel="noopener noreferrer">
      {cover && (
        // eslint-disable-next-line @next/next/no-img-element -- static export
        <img src={cover.image} alt="" width={36} height={36} data-dim={!track.live || undefined} />
      )}
      <span style={{ minWidth: 0 }}>
        <span className="mono" style={{ color: "var(--faint)", display: "flex", alignItems: "center", gap: 6 }}>
          {track.live && <span className="eq" aria-hidden="true"><i /><i /><i /></span>}
          {track.live ? "now playing" : "last played"}
        </span>
        <span className="t">{track.title}</span>
        <span style={{ color: "var(--mid)" }}> — {track.artist}</span>
      </span>
    </a>
  )
}
