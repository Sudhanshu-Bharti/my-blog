"use client"

import Link from "next/link"
import { useRef, type ReactNode } from "react"
import { Reveal } from "./reveal"

/** A list of rows sharing one soft highlight that glides to whichever row is hovered. */
export function RowList({ children }: { children: ReactNode }) {
  const hl = useRef<HTMLDivElement>(null)

  const move = (e: React.PointerEvent) => {
    const row = (e.target as HTMLElement).closest<HTMLElement>(".row")
    const h = hl.current
    if (!row || !h) return
    h.style.transform = `translateY(${row.offsetTop}px)`
    h.style.height = `${row.offsetHeight}px`
    h.style.opacity = "1"
  }

  return (
    <div className="list" onPointerOver={move} onPointerLeave={() => hl.current && (hl.current.style.opacity = "0")}>
      <div className="hl" aria-hidden="true" />
      {children}
    </div>
  )
}

type RowProps = {
  title: ReactNode
  desc?: ReactNode
  year?: ReactNode
  href?: string
  i?: number
  selected?: boolean
}

export function Row({ title, desc, year, href, i = 0, selected }: RowProps) {
  const sel = selected ? { "data-selected": "" } : {}
  const external = href ? /^(https?:|mailto:)/.test(href) : false
  const body = (
    <>
      <div>
        <div className="t">
          {title}
          {href && <span className="ar" aria-hidden="true">{external ? "↗" : "→"}</span>}
        </div>
        {desc && (typeof desc === "string" ? <div className="d">{desc}</div> : desc)}
      </div>
      {year && <div className="y mono">{year}</div>}
    </>
  )

  if (!href) return <Reveal i={i} className="row" {...sel}>{body}</Reveal>
  if (external)
    return (
      <Reveal as="a" i={i} className="row" {...sel} href={href} target="_blank" rel="noopener noreferrer">
        {body}
      </Reveal>
    )
  return (
    <Reveal as={Link} i={i} className="row" {...sel} href={href}>
      {body}
    </Reveal>
  )
}
