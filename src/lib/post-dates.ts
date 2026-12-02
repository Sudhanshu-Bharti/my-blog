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
