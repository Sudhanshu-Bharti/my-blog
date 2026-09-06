"use client"

import { useEffect, useState } from "react"
import { Github, Loader2 } from "lucide-react"

type ContributionDay = {
  date: string
  count: number
  level: 0 | 1 | 2 | 3 | 4
}

type ContributionResponse = {
  contributions: ContributionDay[]
  total: Record<string, number>
}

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
        const currentYear = new Date().getFullYear()
        const previousYear = currentYear - 1

        const [currentYearResponse, previousYearResponse] = await Promise.all([
          fetch(
            `https://github-contributions-api.jogruber.de/v4/${username}?y=${currentYear}`,
            {
              method: "GET",
              headers: { "Content-Type": "application/json" },
            }
          ),
          fetch(
            `https://github-contributions-api.jogruber.de/v4/${username}?y=${previousYear}`,
            {
              method: "GET",
              headers: { "Content-Type": "application/json" },
            }
          ),
        ])

        if (!currentYearResponse.ok || !previousYearResponse.ok) {
          throw new Error("Failed to fetch data")
        }

        const [currentYearData, previousYearData] = await Promise.all([
          currentYearResponse.json(),
          previousYearResponse.json(),
        ])

        const allContributions = [
          ...previousYearData.contributions,
          ...currentYearData.contributions,
        ].sort(
          (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
        )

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

  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = {
      month: "short",
      day: "numeric",
      year: "numeric",
    }
    return new Date(dateString).toLocaleDateString("en-US", options)
  }

  const getContributionColor = (level: number) => {
    switch (level) {
      case 0:
        return "var(--border)"
      case 1:
        return "var(--emerald-muted)"
      case 2:
        return "var(--emerald-dim)"
      case 3:
        return "var(--emerald)"
      case 4:
        return "var(--accent)"
      default:
        return "var(--border)"
    }
  }

  if (loading) {
    return (
      <div
        className="border p-4 flex items-center justify-center"
        style={{ borderColor: "var(--border)" }}
      >
        <Loader2
          className="w-4 h-4 animate-spin shrink-0"
          style={{
            color: "var(--emerald)",
            animation: "spin 0.8s linear infinite",
          }}
        />
        <span className="ml-2 text-xs font-mono" style={{ color: "var(--fg-dim)" }}>
          loading activity...
        </span>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div
        className="border p-4 flex items-center justify-center"
        style={{ borderColor: "var(--border)" }}
      >
        <Github className="w-4 h-4 mr-2 shrink-0" style={{ color: "var(--fg-ghost)" }} />
        <span className="text-xs font-mono" style={{ color: "var(--fg-dim)" }}>
          couldn&apos;t load activity
        </span>
      </div>
    )
  }

  const CELL = 12
  const GAP = 3
  const WEEK_W = CELL + GAP
  const totalWeeks = data.weeks.length

  return (
    <div className="border overflow-hidden" style={{ borderColor: "var(--border)" }}>
      {/* Header */}
      <div className="px-4 py-3 flex items-center justify-between border-b" style={{ borderColor: "var(--border)" }}>
        <div className="flex items-center gap-2 text-xs font-mono" style={{ color: "var(--fg-dim)" }}>
          <Github className="w-3.5 h-3.5 text-[var(--fg-muted)]" />
          <span className="tabular-nums font-semibold text-[var(--fg)]">{data.totalContributions}</span>
          <span style={{ color: "var(--fg-ghost)" }}>contributions in the last year</span>
        </div>
        <a
          href={`https://github.com/${username}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[11px] font-mono text-[var(--fg-dim)] hover:text-[var(--accent)] transition-colors flex items-center gap-1"
        >
          <span>@{username}</span>
          <span className="text-[10px]">↗</span>
        </a>
      </div>

      {/* Graph — Full width, no scroll on desktop */}
      <div className="p-4 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        <div className="min-w-max">
          {/* Month labels — positioned by week index */}
          <div
            className="relative mb-1.5"
            style={{ width: totalWeeks * WEEK_W + 28, height: 14, marginLeft: 28 }}
          >
            {data.months.map((month, i) => (
              <span
                key={i}
                className="absolute text-[10px] font-mono select-none"
                style={{
                  left: month.index * WEEK_W,
                  color: "var(--fg-ghost)",
                  top: 0,
                }}
              >
                {month.name}
              </span>
            ))}
          </div>

          {/* Grid */}
          <div className="flex">
            {/* Day-of-week labels */}
            <div
              className="flex flex-col gap-[3px] mr-2 text-[10px] font-mono shrink-0 select-none"
              style={{ color: "var(--fg-ghost)", width: 20 }}
            >
              {["", "Mon", "", "Wed", "", "Fri", ""].map((label, i) => (
                <div key={i} style={{ height: CELL, lineHeight: `${CELL}px` }}>
                  {label}
                </div>
              ))}
            </div>

            {/* Weeks */}
            <div className="flex gap-[3px]">
              {data.weeks.map((week, weekIndex) => (
                <div key={weekIndex} className="flex flex-col gap-[3px]">
                  {Array.from({ length: 7 }, (_, dayIndex) => {
                    const day = week.find(
                      (d) => new Date(d.date).getDay() === dayIndex
                    )
                    return (
                      <div
                        key={dayIndex}
                        className="transition-all duration-150 cursor-pointer rounded-[1px] hover:scale-125 hover:z-10"
                        style={{
                          width: CELL,
                          height: CELL,
                          backgroundColor: day
                            ? getContributionColor(day.level)
                            : "transparent",
                          outline: day && day.level > 0 ? "none" : `1px solid var(--border)`,
                        }}
                        title={
                          day
                            ? `${day.count} contribution${day.count !== 1 ? "s" : ""} on ${formatDate(day.date)}`
                            : ""
                        }
                      >
                        <span className="sr-only">
                          {day
                            ? `${day.count} contributions on ${formatDate(day.date)}`
                            : "No data"}
                        </span>
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Legend */}
          <div className="mt-3 flex items-center justify-end gap-1.5 text-[10px] font-mono" style={{ color: "var(--fg-ghost)" }}>
            <span>Less</span>
            {[0, 1, 2, 3, 4].map((level) => (
              <div
                key={level}
                className="w-2.5 h-2.5 rounded-[1px]"
                style={{
                  backgroundColor: getContributionColor(level),
                  outline: level === 0 ? "1px solid var(--border)" : "none",
                }}
              />
            ))}
            <span>More</span>
          </div>
        </div>
      </div>
    </div>
  )
}

