import type { CSSProperties } from "react"

/** Letters rise in one by one on load. */
export function SplitName({ text, className = "" }: { text: string; className?: string }) {
  return (
    <h1 className={`split ${className}`} aria-label={text}>
      {[...text].map((c, i) => (
        <span key={i} aria-hidden="true" style={{ "--i": i } as CSSProperties}>
          {c === " " ? " " : c}
        </span>
      ))}
    </h1>
  )
}
