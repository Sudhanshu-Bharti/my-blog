// GitHub contributions, shared by the activity grid and the stars in the night sky.

export type ContributionDay = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 }

const DAY = 864e5
const cache = new Map<string, Promise<ContributionDay[]>>()

async function load(username: string): Promise<ContributionDay[]> {
  const year = new Date().getFullYear()
  const days = await Promise.all(
    [year - 1, year].map(async (y) => {
      const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${username}?y=${y}`)
      if (!res.ok) throw new Error("Failed to fetch data")
      return (await res.json()).contributions as ContributionDay[]
    }),
  )
  return days.flat().sort((a, b) => a.date.localeCompare(b.date))
}

/** This year's and last year's days, oldest first. Fetched once per visit; a failure is not remembered. */
export const getContributions = (username: string): Promise<ContributionDay[]> => {
  let p = cache.get(username)
  if (!p) {
    p = load(username)
    p.catch(() => cache.delete(username))
    cache.set(username, p)
  }
  return p
}

export type CommitStar = ContributionDay & { x: number; y: number; linked: boolean }

const hash = (s: string): number => {
  let h = 2166136261
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  h = Math.imul(h ^ (h >>> 15), 2246822507)
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296
}

/** The past year's active days as stars: oldest on the left, height fixed per date, `linked` to the star before on a streak. */
export const starMap = (days: ContributionDay[], now: Date = new Date(), max = 90): CommitStar[] => {
  const t = now.getTime()
  const active = days.filter((d) => d.count > 0 && Date.parse(d.date) <= t && t - Date.parse(d.date) < 365 * DAY).slice(-max)
  return active.map((d, i) => ({
    ...d,
    x: (i + 0.5) / active.length,
    y: hash(d.date),
    linked: i > 0 && Date.parse(d.date) - Date.parse(active[i - 1].date) === DAY,
  }))
}
