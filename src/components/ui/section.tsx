import type { ReactNode } from "react"
import { Reveal } from "./reveal"

export function Section({ label, className = "", children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <section className={`section ${className}`}>
      <Reveal className="label mono">{label}</Reveal>
      <div>{children}</div>
    </section>
  )
}
