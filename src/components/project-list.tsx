"use client"

import { useId, useState } from "react"
import type { PortfolioProject } from "@/lib/projects"
import { RowList } from "./ui/row-list"
import { Reveal } from "./ui/reveal"
import { ProjectScene } from "./project-scene"

export function ProjectList({ projects, openFirst = false }: { projects: PortfolioProject[]; openFirst?: boolean }) {
  const [open, setOpen] = useState<Set<string>>(() => new Set(openFirst && projects[0] ? [projects[0].title] : []))
  const base = useId()

  const toggle = (title: string) =>
    setOpen((o) => {
      const next = new Set(o)
      if (!next.delete(title)) next.add(title)
      return next
    })

  return (
    <RowList>
      {projects.map((p, i) => {
        const isOpen = open.has(p.title)
        const bodyId = `${base}-${i}`
        return (
          <Reveal key={p.title} i={i + 1} className="row project" data-open={isOpen || undefined}>
            <ProjectScene title={p.title} />
            <div className="ptext">
              <button type="button" className="phead" aria-expanded={isOpen} aria-controls={bodyId} onClick={() => toggle(p.title)}>
                <span className="pmain">
                  <span className="t">{p.title}</span>
                  <span className="d">{p.description}</span>
                </span>
                <span className="y mono">{p.period}</span>
                <span className="pplus" aria-hidden="true" />
              </button>
              <div className="pbody" id={bodyId} role="region" aria-label={`${p.title} details`}>
                <div>
                  <div className="pinner">
                    <p className="mono" style={{ color: "var(--faint)" }}>{p.role}</p>
                    <ul>
                      {p.achievements.map((a) => (
                        <li key={a}>{a}</li>
                      ))}
                    </ul>
                    <div className="chips mono">
                      {p.technologies.map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                    </div>
                    <a className="visit mono" href={p.href} target="_blank" rel="noopener noreferrer" tabIndex={isOpen ? 0 : -1}>
                      visit {new URL(p.href).hostname.replace(/^www\./, "")}
                      <span aria-hidden="true">↗</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        )
      })}
    </RowList>
  )
}
