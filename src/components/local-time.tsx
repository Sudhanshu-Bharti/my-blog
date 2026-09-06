"use client"

import { useEffect, useState } from "react"

const timeFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
})

function getLocalTime() {
  return timeFormatter.format(new Date())
}

export function LocalTime() {
  const [time, setTime] = useState("--:--")

  useEffect(() => {
    setTime(getLocalTime())

    const interval = window.setInterval(() => {
      setTime(getLocalTime())
    }, 60_000)

    return () => window.clearInterval(interval)
  }, [])

  return (
    <time className="tabular-nums text-[var(--fg-dim)]" aria-label="Local time in Gandhinagar">
      ist {time}
    </time>
  )
}
