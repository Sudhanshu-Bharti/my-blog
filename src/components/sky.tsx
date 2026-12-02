"use client"

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react"
import { mountSky, type MountedSky } from "@/vendor/ascii-sky"
import { PHASES, type SkyPhase } from "@/lib/sky-phase"

type SkyState = [phase: SkyPhase | null, cycle: () => void]

const SkyContext = createContext<SkyState>([null, () => {}])

export const useSkyPhase = (): SkyState => useContext(SkyContext)

const readPhase = (): SkyPhase => {
  const p = document.documentElement.dataset.sky as SkyPhase | undefined
  return p && PHASES.includes(p) ? p : "light"
}

export function SkyProvider({ children }: { children: React.ReactNode }) {
  // null on the server and first client render, so nothing phase-specific hydrates wrong
  const [phase, setPhase] = useState<SkyPhase | null>(null)

  useEffect(() => setPhase(readPhase()), [])

  const cycle = useCallback(() => {
    setPhase((p) => {
      const next = PHASES[(PHASES.indexOf(p ?? readPhase()) + 1) % PHASES.length]
      document.documentElement.dataset.sky = next
      return next
    })
  }, [])

  return <SkyContext.Provider value={[phase, cycle]}>{children}</SkyContext.Provider>
}

export function Sky() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const skyRef = useRef<MountedSky | undefined>(undefined)
  const [phase] = useSkyPhase()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const sky = mountSky(canvas, { theme: readPhase(), assets: "/ascii-sky/" })
    skyRef.current = sky
    sky.ready.catch(() => undefined) // no sky assets: the page still has its token background
    return () => {
      sky.stop()
      skyRef.current = undefined
    }
  }, [])

  useEffect(() => {
    if (phase) skyRef.current?.setTheme(phase)
  }, [phase])

  useEffect(() => {
    const frame = frameRef.current
    if (!frame || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const y = window.scrollY
        frame.style.transform = `translate3d(0, ${y * 0.35}px, 0)`
        frame.style.opacity = String(Math.max(0, 1 - y / 500))
      })
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", onScroll)
    }
  }, [])

  return (
    <div className="sky" aria-hidden="true">
      <div className="sky-frame" ref={frameRef}>
        <canvas ref={canvasRef} />
      </div>
    </div>
  )
}
