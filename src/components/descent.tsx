"use client"

import { useEffect, useRef, useState } from "react"

const STOPS = ["work", "experience", "writing", "about", "sea"]

/** Home's margin map: the sun or moon sinks from the sky to the sea as you scroll, past each section on the way. */
export function Descent() {
  const orb = useRef<HTMLSpanElement>(null)
  const [at, setAt] = useState(-1) // -1 while still up in the sky, where the map stays hidden

  useEffect(() => {
    let raf = 0
    const update = () => {
      const tops = STOPS.map((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? 0) + scrollY - innerHeight * 0.4)
      const end = document.documentElement.scrollHeight - innerHeight
      tops[tops.length - 1] = Math.min(tops[tops.length - 1], end - 1)
      let i = tops.findLastIndex((top) => scrollY >= top)
      const part = i < 0 || i === tops.length - 1 ? 0 : (scrollY - tops[i]) / (tops[i + 1] - tops[i])
      const p = (Math.max(0, i) + Math.min(1, part)) / (tops.length - 1)
      orb.current?.style.setProperty("--p", String(p))
      setAt(scrollY < 260 ? -1 : Math.max(0, i))
    }
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }
    update()
    addEventListener("scroll", onScroll, { passive: true })
    addEventListener("resize", onScroll)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener("scroll", onScroll)
      removeEventListener("resize", onScroll)
    }
  }, [])

  const go = (e: React.MouseEvent, id: string) => {
    e.preventDefault()
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches
    document.getElementById(id)?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" })
  }

  return (
    <nav className="descent" aria-label="On this page" data-shown={at >= 0 || undefined}>
      <span ref={orb} className="descent-orb" aria-hidden="true" />
      {STOPS.map((id, i) => (
        <a key={id} href={`#${id}`} aria-current={i === at ? "location" : undefined} onClick={(e) => go(e, id)}>
          {id}
        </a>
      ))}
    </nav>
  )
}
