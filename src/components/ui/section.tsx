import type { ReactNode } from "react"
import { Reveal } from "./reveal"

export function Section({ label, className = "", wide, children }: { label: string; className?: string; wide?: boolean; children: ReactNode }) {
  return (
    <section id={label} className={`section ${className}`} data-wide={wide || undefined}>
      <Reveal as="h2" className="label">{label}</Reveal>
      <div>{children}</div>
    </section>
  )
}
