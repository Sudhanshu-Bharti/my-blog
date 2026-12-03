import type { CSSProperties } from "react"

/** Caller's style plus the stagger index; `--i` must win so a passed style never drops the stagger. */
export const revealStyle = (i: number, style?: CSSProperties): CSSProperties => ({ ...style, "--i": i }) as CSSProperties
