"use client"

import { useRef, useState } from "react"

const NOISE = "!<>-_\/[]{}=+*^?#"

/** Text that briefly scrambles and resolves left to right when hovered. */
export function Scramble({ text }: { text: string }) {
  const [shown, setShown] = useState(text)
  const raf = useRef(0)

  const run = () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    cancelAnimationFrame(raf.current)
    const start = performance.now()
    const tick = (now: number) => {
      const settled = Math.floor((now - start) / 32) // one more letter settles every 32ms
      setShown([...text].map((ch, i) => (i < settled || ch === " " ? ch : NOISE[(Math.random() * NOISE.length) | 0])).join(""))
      if (settled < text.length) raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
  }

  return (
    <span onMouseEnter={run} onFocus={run} aria-label={text}>
      <span aria-hidden="true">{shown}</span>
    </span>
  )
}
