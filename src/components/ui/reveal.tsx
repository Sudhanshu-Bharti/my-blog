"use client"

import { createElement, useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react"
import { revealStyle } from "@/lib/reveal-style"

let io: IntersectionObserver | undefined
const observer = () =>
  (io ??= new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in")
          io?.unobserve(e.target)
        }
      }),
    { threshold: 0, rootMargin: "0px 0px -8% 0px" }, // threshold 0: tall elements (a whole post) must still reveal
  ))

/** Fades, unblurs and lifts its element in once it scrolls into view; `i` staggers by 70ms. */
export function Reveal({
  as = "div",
  i = 0,
  className = "",
  style,
  children,
  ...rest
}: { as?: ElementType; i?: number; className?: string; style?: CSSProperties; children?: ReactNode } & Record<string, unknown>) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    observer().observe(el)
    return () => observer().unobserve(el)
  }, [])

  // className must stay stable per element: the observer adds "in" imperatively and a changed className would wipe it
  return createElement(as, { ...rest, ref, className: `rv ${className}`, style: revealStyle(i, style) }, children)
}
