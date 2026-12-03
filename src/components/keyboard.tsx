"use client"

import { useEffect, useRef, useState } from "react"
import { SHORTCUTS } from "@/lib/status"

// A faint keyboard that echoes what you type anywhere on the page. Keys that do something are marked;
// click one and it fires, exactly as if you had pressed it.
const LAYOUT = [
  ["esc", "`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "=", "⌫"],
  ["tab", "q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "[", "]", "\\"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l", ";", "'", "↵"],
  ["⇧", "z", "x", "c", "v", "b", "n", "m", ",", ".", "/", "⇧"],
  ["space"],
]
const LABEL: Record<string, string> = { escape: "esc", backspace: "⌫", tab: "tab", enter: "↵", shift: "⇧", " ": "space" }
const typing = (el: EventTarget | null) => el instanceof HTMLElement && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName))

export const echo = (text: string) => dispatchEvent(new CustomEvent("status-echo", { detail: text }))

export function Keyboard() {
  const [hit, setHit] = useState<Record<string, number>>({})
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({})

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const label = LABEL[e.key.toLowerCase()] ?? e.key.toLowerCase()
      setHit((h) => ({ ...h, [label]: (h[label] ?? 0) + 1 }))
      clearTimeout(timers.current[label])
      timers.current[label] = setTimeout(() => setHit((h) => ({ ...h, [label]: 0 })), 520)
      if (!typing(e.target) && !e.metaKey && !e.ctrlKey && SHORTCUTS[label]) echo(`:${label}  ${SHORTCUTS[label]}`)
    }
    addEventListener("keydown", onKey)
    const t = timers.current
    return () => {
      removeEventListener("keydown", onKey)
      Object.values(t).forEach(clearTimeout)
    }
  }, [])

  const press = (key: string) => dispatchEvent(new KeyboardEvent("keydown", { key }))

  return (
    <div className="keyboard mono" aria-label="Keyboard shortcuts">
      {LAYOUT.map((row, r) => (
        <div key={r} className="krow">
          {row.map((k, i) =>
            SHORTCUTS[k] ? (
              <button key={i} type="button" className="key cmd" data-hit={hit[k] ? "" : undefined} title={SHORTCUTS[k]} onClick={() => press(k)} onMouseEnter={() => echo(`:${k}  ${SHORTCUTS[k]}`)}>
                {k}
              </button>
            ) : (
              <span key={i} className="key" data-hit={hit[k] ? "" : undefined} data-wide={k.length > 1 || undefined} aria-hidden="true">
                {k}
              </span>
            ),
          )}
        </div>
      ))}
    </div>
  )
}
