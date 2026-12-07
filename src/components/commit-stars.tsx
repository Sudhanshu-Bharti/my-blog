"use client"

import { useEffect, useState } from "react"
import { getContributions, starMap, type CommitStar } from "@/lib/contributions"

const when = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).toLowerCase()

/** At night every day with a GitHub contribution is a star, brighter when busier; days in a row join into constellations. */
export function CommitStars({ username }: { username: string }) {
  const [stars, setStars] = useState<CommitStar[]>([])

  useEffect(() => {
    let on = true
    getContributions(username).then(
      (days) => on && setStars(starMap(days)),
      () => undefined, // no data: the sky keeps its ordinary stars
    )
    return () => {
      on = false
    }
  }, [username])

  return (
    <div className="commit-stars mono">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        {stars.map((s, i) => s.linked && <line key={s.date} x1={stars[i - 1].x * 100} y1={stars[i - 1].y * 100} x2={s.x * 100} y2={s.y * 100} />)}
      </svg>
      {stars.map((s) => (
        <span
          key={s.date}
          data-level={s.level}
          data-side={s.x < 0.15 ? "right" : s.x > 0.85 ? "left" : undefined}
          data-tip={`${s.count} contribution${s.count === 1 ? "" : "s"}, ${when(s.date)}`}
          style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%` }}
        >
          +
        </span>
      ))}
    </div>
  )
}
