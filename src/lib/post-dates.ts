type Dated = { metadata?: { date?: string } }

const time = (date?: string): number => {
  const t = date ? new Date(date).getTime() : NaN
  return Number.isNaN(t) ? 0 : t
}

export const byDateDesc = (a: Dated, b: Dated): number => time(b.metadata?.date) - time(a.metadata?.date)

export const shortDate = (date?: string): string => {
  const t = time(date)
  return t ? new Date(t).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" }).toLowerCase() : ""
}

export const readingTime = (text: string): string => {
  const words = text.replace(/```[\s\S]*?```/g, " ").split(/\s+/).filter(Boolean).length
  return `${Math.max(1, Math.round(words / 220))} min`
}

export const groupByYear = <T extends Dated>(posts: T[]): { year: string; posts: T[] }[] => {
  const groups: { year: string; posts: T[] }[] = []
  for (const p of [...posts].sort(byDateDesc)) {
    const t = time(p.metadata?.date)
    const year = t ? String(new Date(t).getUTCFullYear()) : ""
    const last = groups[groups.length - 1]
    if (last?.year === year) last.posts.push(p)
    else groups.push({ year, posts: [p] })
  }
  return groups
}

export const adjacent = <T extends Dated & { slug: string }>(posts: T[], slug: string): { newer?: T; older?: T } => {
  const sorted = [...posts].sort(byDateDesc)
  const i = sorted.findIndex((p) => p.slug === slug)
  return i < 0 ? { newer: undefined, older: undefined } : { newer: sorted[i - 1], older: sorted[i + 1] }
}
