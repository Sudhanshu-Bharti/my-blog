"use client"

import { useEffect, useRef } from "react"

/** A hairline in the accent colour across the top that fills as you read. */
export function ReadingProgress() {
  const bar = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let raf = 0
    const update = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - innerHeight
        bar.current?.style.setProperty("--p", String(max > 0 ? Math.min(1, scrollY / max) : 0))
      })
    }
    update()
    addEventListener("scroll", update, { passive: true })
    addEventListener("resize", update)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener("scroll", update)
      removeEventListener("resize", update)
    }
  }, [])

  return <div ref={bar} className="progress" aria-hidden="true" />
}
