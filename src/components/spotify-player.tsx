"use client"

import { useEffect, useState, useRef } from "react"
import { getNowPlaying } from "@/lib/spotify_getNowPlaying"

type SpotifyData = {
  isPlaying: boolean
  title: string
  artist: string
  albumImageUrl: string
  songUrl: string
  timePlayed?: number
  timeTotal?: number
}

type PlayerState = "PLAYING" | "PAUSED" | "OFFLINE" | "ERROR"

export function SpotifyPlayer() {
  const [data, setData] = useState<SpotifyData | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [playerState, setPlayerState] = useState<PlayerState>("OFFLINE")
  const [lastPlayedTrack, setLastPlayedTrack] = useState<SpotifyData | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  const formatTime = (milliseconds: number): string => {
    const totalSeconds = Math.floor(milliseconds / 1000)
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60
    return `${minutes}:${seconds.toString().padStart(2, "0")}`
  }

  useEffect(() => {
    try {
      const savedTrack = localStorage.getItem("lastPlayedTrack")
      if (savedTrack) {
        const parsedTrack = JSON.parse(savedTrack)
        setLastPlayedTrack(parsedTrack)
      }
    } catch (error) {
      console.error("Failed to load last played track:", error)
    }
  }, [])

  useEffect(() => {
    const fetchNowPlaying = async () => {
      try {
        const response = await getNowPlaying()

        if (typeof response === "object" && response !== null) {
          const spotifyData: SpotifyData = {
            isPlaying: response.isPlaying,
            title: response.title,
            artist: response.artist,
            albumImageUrl: response.albumImageUrl,
            songUrl: response.songUrl,
            timePlayed: response.timePlayed,
            timeTotal: response.timeTotal,
          }

          try {
            localStorage.setItem("lastPlayedTrack", JSON.stringify(spotifyData))
          } catch (error) {
            console.error("Failed to save track:", error)
          }

          setData(spotifyData)
          setLastPlayedTrack(spotifyData)
          setPlayerState(spotifyData.isPlaying ? "PLAYING" : "PAUSED")
        } else if (response === "Currently Not Playing") {
          setData(null)
          setPlayerState("OFFLINE")
        } else {
          setData(null)
          setPlayerState("ERROR")
        }
      } catch (error) {
        console.error("Failed to fetch Spotify data:", error)
        setData(null)
        setPlayerState("ERROR")
      } finally {
        setLoading(false)
      }
    }

    fetchNowPlaying()
    intervalRef.current = setInterval(() => {
      fetchNowPlaying()
    }, 5000)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [])

  const track = data && playerState !== "OFFLINE" && playerState !== "ERROR" ? data : null
  const shown = track ?? lastPlayedTrack
  const progress = track?.timePlayed !== undefined && track?.timeTotal ? track.timePlayed / track.timeTotal : null

  if (loading) return <p className="mono" style={{ color: "var(--faint)" }}>listening…</p>

  if (!shown) {
    return (
      <p className="mono" style={{ color: "var(--faint)" }}>
        {playerState === "ERROR" ? "spotify unavailable" : "not playing right now"}
      </p>
    )
  }

  return (
    <a className="spotify" href={shown.songUrl} target="_blank" rel="noopener noreferrer">
      {shown.albumImageUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- static export
        <img src={shown.albumImageUrl} alt="" width={36} height={36} data-dim={!track?.isPlaying || undefined} />
      )}
      <span style={{ minWidth: 0 }}>
        <span className="mono" style={{ color: "var(--faint)", display: "flex", alignItems: "center", gap: 6 }}>
          {track?.isPlaying && <span className="eq" aria-hidden="true"><i /><i /><i /></span>}
          {track?.isPlaying ? "now playing" : track ? "paused" : "last played"}
          {progress !== null && track?.timePlayed !== undefined && track.timeTotal !== undefined && (
            <span> · {formatTime(track.timePlayed)} / {formatTime(track.timeTotal)}</span>
          )}
        </span>
        <span className="t">{shown.title}</span>
        <span style={{ color: "var(--mid)" }}> — {shown.artist}</span>
      </span>
    </a>
  )
}
