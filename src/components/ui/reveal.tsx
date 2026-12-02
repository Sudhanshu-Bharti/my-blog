"use client"

import { createElement, useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react"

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
  children,
  ...rest
}: { as?: ElementType; i?: number; className?: string; children?: ReactNode } & Record<string, unknown>) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    observer().observe(el)
    return () => observer().unobserve(el)
  }, [])

  return createElement(as, { ref, className: `rv ${className}`, style: { "--i": i } as CSSProperties, ...rest }, children)
}
