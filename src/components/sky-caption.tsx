"use client"

import { useEffect, useRef, useState } from "react"
import { useSkyPhase } from "./sky"
import { PHASE_LABEL } from "@/lib/sky-phase"

type Label = { id: number; text: string; state?: "in" | "out" }

export function SkyCaption() {
  const [phase, cycle] = useSkyPhase()
  const [labels, setLabels] = useState<Label[]>([{ id: 0, text: "now" }])
  const first = useRef(true)

  useEffect(() => {
    if (!phase) return
    if (first.current) {
      first.current = false
      setLabels([{ id: 0, text: `now, ${PHASE_LABEL[phase]}` }])
      return
    }
    // old label slides up and out while the new one slides in from below
    const id = Date.now()
    setLabels((ls) => [...ls.map((l) => ({ ...l, state: "out" as const })), { id, text: PHASE_LABEL[phase], state: "in" }])
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setLabels((ls) => ls.map((l) => (l.id === id ? { ...l, state: undefined } : l)))))
    const t = setTimeout(() => setLabels((ls) => ls.filter((l) => l.id === id)), 650)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(t)
    }
  }, [phase])

  return (
    <button type="button" className="caption mono rv in" onClick={cycle} title="Change the sky">
      <span className="dot" />
      <span>
        the sky over gandhinagar,{" "}
        <span className="swap" aria-live="polite">
          {labels.map((l) => (
            <span key={l.id} data-state={l.state}>
              {l.text}
            </span>
          ))}
        </span>
      </span>
      <span className="hint">· click to change</span>
    </button>
  )
}
