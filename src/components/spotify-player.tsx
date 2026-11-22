"use client"

import { useEffect, useState, useRef } from "react"
import { Music, Play, Pause } from "lucide-react"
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

  if (loading) {
    return (
      <div className="border p-3 flex items-center gap-3" style={{ borderColor: "var(--border)" }}>
        <div
          className="w-2 h-2 rounded-full shrink-0"
          style={{
            backgroundColor: "var(--accent)",
            animation: "pulse 1.5s ease-in-out infinite",
          }}
        />
        <span className="text-xs font-mono" style={{ color: "var(--fg-dim)" }}>loading...</span>
      </div>
    )
  }

  if (!data || playerState === "OFFLINE") {
    if (lastPlayedTrack) {
      return (
        <a
          href={lastPlayedTrack.songUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="border p-3 flex items-center gap-3 hover-lift block"
          style={{
            borderColor: "var(--border)",
            transition: "border-color 0.2s ease, transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          <div className="relative flex-shrink-0">
            {lastPlayedTrack.albumImageUrl ? (
              <img src={lastPlayedTrack.albumImageUrl} alt="" className="w-10 h-10 object-cover" style={{ opacity: 0.6 }} />
            ) : (
              <div className="w-10 h-10 flex items-center justify-center" style={{ backgroundColor: "var(--border)" }}>
                <Music className="w-4 h-4" style={{ color: "var(--fg-ghost)" }} />
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-mono mb-0.5" style={{ color: "var(--fg-dim)" }}>last played</p>
            <p className="text-[13px] truncate font-medium" style={{ color: "var(--fg-muted)" }}>{lastPlayedTrack.title}</p>
            <p className="text-xs truncate" style={{ color: "var(--fg-dim)" }}>{lastPlayedTrack.artist}</p>
          </div>
        </a>
      )
    }
    return (
      <div className="border p-3 flex items-center gap-3" style={{ borderColor: "var(--border)" }}>
        <div className="w-10 h-10 flex items-center justify-center shrink-0" style={{ backgroundColor: "var(--border)" }}>
          <Music className="w-4 h-4" style={{ color: "var(--fg-ghost)" }} />
        </div>
        <div>
          <p className="text-[13px]" style={{ color: "var(--fg-muted)" }}>{playerState === "OFFLINE" ? "not playing" : "offline"}</p>
          <p className="text-xs font-mono" style={{ color: "var(--fg-ghost)" }}>{playerState === "OFFLINE" ? "check back later" : "—"}</p>
        </div>
      </div>
    )
  }

  if (playerState === "ERROR") {
    return (
      <div className="border p-3 flex items-center gap-3" style={{ borderColor: "var(--border)" }}>
        <div className="w-10 h-10 flex items-center justify-center shrink-0" style={{ backgroundColor: "var(--border)" }}>
          <Music className="w-4 h-4" style={{ color: "var(--fg-ghost)" }} />
        </div>
        <div>
          <p className="text-[13px]" style={{ color: "var(--fg-dim)" }}>spotify unavailable</p>
          <p className="text-xs font-mono" style={{ color: "var(--fg-ghost)" }}>{playerState === "ERROR" ? "refresh to retry" : "—"}</p>
        </div>
      </div>
    )
  }

  return (
    <a
      href={data.songUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="border p-0 block hover-lift"
      style={{
        borderColor: "var(--border)",
        transition: "border-color 0.2s ease, transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s ease",
      }}
    >
      <div className="p-3 flex items-center gap-3">
        <div className="relative flex-shrink-0">
          {data.albumImageUrl ? (
            <img
              src={data.albumImageUrl}
              alt=""
              className="w-10 h-10 object-cover"
              style={{ opacity: 0.85, transition: "opacity 0.2s ease" }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = "0.85")}
            />
          ) : (
            <div className="w-10 h-10 flex items-center justify-center" style={{ backgroundColor: "var(--border)" }}>
              <Music className="w-4 h-4" style={{ color: "var(--fg-ghost)" }} />
            </div>
          )}
          {data.isPlaying && (
            <div
              className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full"
              style={{
                backgroundColor: "var(--accent)",
                boxShadow: "0 0 6px var(--accent-glow)",
                animation: "pulse 2s ease-in-out infinite",
              }}
            />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-medium truncate" style={{ color: "var(--fg)" }}>{data.title}</p>
          <p className="text-xs truncate" style={{ color: "var(--fg-dim)" }}>{data.artist}</p>
        </div>

        <div className="flex-shrink-0">
          {data.isPlaying ? (
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center"
              style={{
                border: "1px solid var(--accent)",
                backgroundColor: "var(--accent-glow)",
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "var(--accent)"
                e.currentTarget.style.borderColor = "var(--accent)"
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "var(--accent-glow)"
                e.currentTarget.style.borderColor = "var(--accent)"
              }}
            >
              <Play className="w-3 h-3" style={{ color: "var(--accent)" }} />
            </div>
          ) : (
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center"
              style={{
                border: "1px solid var(--border)",
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "var(--accent)"
                e.currentTarget.style.backgroundColor = "var(--accent-glow)"
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "var(--border)"
                e.currentTarget.style.backgroundColor = "transparent"
              }}
            >
              <Pause className="w-3 h-3" style={{ color: "var(--fg-dim)" }} />
            </div>
          )}
        </div>
      </div>

      {data.timePlayed !== undefined && data.timeTotal !== undefined && (
        <div className="px-3 pb-3">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono" style={{ color: "var(--fg-ghost)" }}>{formatTime(data.timePlayed)}</span>
            <div
              className="flex-1 h-0.5 rounded-full"
              style={{ backgroundColor: "var(--border)" }}
            >
              <div
                className="h-full rounded-full transition-all duration-1000"
                style={{
                  width: `${(data.timePlayed / data.timeTotal) * 100}%`,
                  backgroundColor: "var(--accent)",
                }}
              />
            </div>
            <span className="text-[10px] font-mono" style={{ color: "var(--fg-ghost)" }}>{formatTime(data.timeTotal)}</span>
          </div>
        </div>
      )}
    </a>
  )
}
