/** Vim's ruler position: Top, Bot, All (nothing to scroll) or a percentage. */
export const scrollLabel = (y: number, max: number): string => {
  if (max <= 0) return "All"
  if (y <= 0) return "Top"
  if (y >= max - 1) return "Bot"
  return `${Math.round((y / max) * 100)}%`
}

/** Keyboard shortcuts the site answers to, and what the status line echoes for each. */
export const SHORTCUTS: Record<string, string> = {
  h: "home",
  b: "blog",
  p: "projects",
  u: "uses",
  t: "change the sky",
  m: "sound on or off",
  "/": "search posts",
}
