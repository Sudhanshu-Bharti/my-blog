"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { mixFor, startAmbience, type Ambience } from "@/lib/sound"
import type { SkyPhase } from "@/lib/sky-phase"

/** Ambient sound, off until asked for. What plays follows the sky and how far down the page you are. */
export function useSound(phase: SkyPhase | null): [on: boolean, toggle: () => void] {
  const [on, setOn] = useState(false)
  const ambience = useRef<Ambience | null>(null)

  const toggle = useCallback(() => {
    if (ambience.current) {
      ambience.current.stop()
      ambience.current = null
      setOn(false)
    } else {
      ambience.current = startAmbience() // here, not in an effect: browsers only allow sound from the click itself
      setOn(true)
    }
  }, [])

  useEffect(() => {
    if (!on) return
    const remix = () => {
      const max = document.documentElement.scrollHeight - innerHeight
      ambience.current?.mix(mixFor(phase ?? "light", max > 0 ? Math.min(1, scrollY / max) : 0))
    }
    const onHide = () => ambience.current?.pause(document.hidden)
    remix()
    addEventListener("scroll", remix, { passive: true })
    document.addEventListener("visibilitychange", onHide)
    return () => {
      removeEventListener("scroll", remix)
      document.removeEventListener("visibilitychange", onHide)
    }
  }, [on, phase])

  useEffect(() => () => ambience.current?.stop(), [])

  return [on, toggle]
}
