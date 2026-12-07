import type { CSSProperties } from "react"

/** Letters rise in one by one on load; words stay whole when the name wraps. */
export function SplitName({ text, className = "" }: { text: string; className?: string }) {
  let n = 0
  return (
    <h1 className={`split ${className}`} aria-label={text}>
      {text.split(" ").map((word, w) => (
        <span key={w} className="word" aria-hidden="true">
          {w > 0 && " "}
          {[...word].map((c, i) => (
            <span key={i} className="ch" style={{ "--i": n++ } as CSSProperties}>
              {c}
            </span>
          ))}
        </span>
      ))}
    </h1>
  )
}
