"use client"

import { useEffect, useState } from "react"
import { getContributions, type ContributionDay } from "@/lib/contributions"

type FormattedContributionData = {
  weeks: ContributionDay[][]
  totalContributions: number
  months: { name: string; index: number }[]
}

export function GitHubActivity({ username = "sudhanshu-bharti" }) {
  const [data, setData] = useState<FormattedContributionData | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<boolean>(false)

  useEffect(() => {
    const fetchGitHubData = async () => {
      setLoading(true)
      setError(false)
      try {
        const allContributions = await getContributions(username)

        const today = new Date()
        const startDate = new Date(today)
        startDate.setDate(today.getDate() - 364)

        const filteredContributions = allContributions.filter((day) => {
          const dayDate = new Date(day.date)
          return dayDate >= startDate && dayDate <= today
        })

        const contributionMap = new Map(
          filteredContributions.map((day) => [day.date, day])
        )

        const weeks: ContributionDay[][] = []
        const months: { name: string; index: number }[] = []

        const firstSunday = new Date(startDate)
        while (firstSunday.getDay() !== 0) {
          firstSunday.setDate(firstSunday.getDate() - 1)
        }

        let lastMonth = -1
        let weekIndex = 0
        const currentWeekStart = new Date(firstSunday)

        while (currentWeekStart <= today) {
          const week: ContributionDay[] = []

          for (let dayIndex = 0; dayIndex < 7; dayIndex++) {
            const currentDate = new Date(currentWeekStart)
            currentDate.setDate(currentWeekStart.getDate() + dayIndex)

            if (currentDate <= today) {
              const dateString = currentDate.toISOString().split("T")[0]
              const contributionDay = contributionMap.get(dateString)

              if (contributionDay) {
                week.push(contributionDay)
              } else if (currentDate >= startDate) {
                week.push({
                  date: dateString,
                  count: 0,
                  level: 0,
                })
              }
            }
          }

          if (week.length > 0) {
            weeks.push(week)

            const firstDay = new Date(week[0].date)
            const month = firstDay.getMonth()

            if (month !== lastMonth && firstDay.getDate() <= 7) {
              months.push({
                name: firstDay.toLocaleDateString("en-US", { month: "short" }),
                index: weekIndex,
              })
              lastMonth = month
            }
          }

          weekIndex++
          currentWeekStart.setDate(currentWeekStart.getDate() + 7)
        }

        const totalContributions = filteredContributions.reduce(
          (sum, day) => sum + day.count,
          0
        )

        setData({
          weeks,
          totalContributions,
          months,
        })
      } catch (error) {
        console.error("Error fetching GitHub data:", error)
        setError(true)
      } finally {
        setLoading(false)
      }
    }

    fetchGitHubData()
  }, [username])

  if (loading) return <p className="mono" style={{ color: "var(--faint)" }}>counting commits…</p>
  if (error || !data) return <p className="mono" style={{ color: "var(--faint)" }}>activity unavailable</p>

  const OPACITY = [0.1, 0.35, 0.55, 0.8, 1]
  let n = 0

  return (
    <a href={`https://github.com/${username}`} target="_blank" rel="noopener noreferrer" style={{ display: "block" }} aria-label={`${data.totalContributions} contributions in the last year on GitHub`}>
      <div className="contrib" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${data.weeks.length}, minmax(5px, 1fr))` }}>
        {Array.from({ length: 7 - (data.weeks[0]?.length ?? 7) }, (_, k) => (
          <i key={`pad${k}`} style={{ visibility: "hidden" }} />
        ))}
        {data.weeks.map((week) =>
          week.map((day) => (
            <i
              key={day.date}
              title={`${day.count} on ${day.date}`}
              style={{ "--o": OPACITY[day.level], "--i": n++ } as React.CSSProperties}
            />
          )),
        )}
      </div>
      <p className="mono" style={{ color: "var(--mid)", marginTop: 8 }}>
        {data.totalContributions.toLocaleString("en-US")} contributions in the last year. at night, they are the stars up top
      </p>
    </a>
  )
}
