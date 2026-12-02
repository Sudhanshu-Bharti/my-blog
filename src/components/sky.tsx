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

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches

export function SkyProvider({ children }: { children: React.ReactNode }) {
  // null on the server and first client render, so nothing phase-specific hydrates wrong
  const [phase, setPhase] = useState<SkyPhase | null>(null)

  useEffect(() => setPhase(readPhase()), [])

  useEffect(() => {
    if (phase) document.documentElement.dataset.sky = phase
  }, [phase])

  const cycle = useCallback(() => {
    setPhase((p) => PHASES[(PHASES.indexOf(p ?? readPhase()) + 1) % PHASES.length])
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

  // Phase change: freeze the old sky as a snapshot and dissolve it over the new one.
  const shown = useRef<SkyPhase | null>(null)
  useEffect(() => {
    if (!phase) return
    const canvas = canvasRef.current
    const changed = shown.current !== null && shown.current !== phase
    shown.current = phase
    if (changed && canvas && canvas.width > 0 && canvas.dataset.ready !== undefined && !reducedMotion()) {
      const ghost = document.createElement("canvas")
      ghost.width = canvas.width
      ghost.height = canvas.height
      ghost.className = "sky-ghost"
      ghost.getContext("2d")?.drawImage(canvas, 0, 0)
      canvas.after(ghost)
      ghost.addEventListener("animationend", () => ghost.remove(), { once: true })
    }
    skyRef.current?.setTheme(phase)
  }, [phase])

  useEffect(() => {
    const frame = frameRef.current
    if (!frame || reducedMotion()) return
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const y = window.scrollY
        frame.style.transform = `translate3d(0, ${y * 0.35}px, 0)`
        frame.style.opacity = String(Math.max(0, 1 - y / 560))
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
        <div className="orb" />
      </div>
      {phase === "dark" && <ShootingStars />}
    </div>
  )
}

type Star = { id: number; top: number; left: number; len: number }

/** At night a star falls every few seconds; catch one to make a wish. */
function ShootingStars() {
  const [stars, setStars] = useState<Star[]>([])
  const [wish, setWish] = useState<{ x: number; y: number; n: number } | null>(null)

  useEffect(() => {
    if (reducedMotion()) return
    let t: ReturnType<typeof setTimeout>
    const spawn = () => {
      const star = { id: Date.now(), top: 20 + Math.random() * 180, left: 15 + Math.random() * 75, len: 80 + Math.random() * 90 }
      setStars((s) => [...s.slice(-2), star])
      t = setTimeout(spawn, 3500 + Math.random() * 6500)
    }
    t = setTimeout(spawn, 1800)
    return () => clearTimeout(t)
  }, [])

  const makeWish = (e: React.MouseEvent, id: number) => {
    const n = Number(localStorage.getItem("wishes") ?? 0) + 1
    localStorage.setItem("wishes", String(n))
    setStars((s) => s.filter((x) => x.id !== id))
    setWish({ x: e.clientX, y: e.clientY, n })
  }

  return (
    <>
      {stars.map((s) => (
        <button
          key={s.id}
          type="button"
          className="shoot"
          tabIndex={-1}
          aria-label="Shooting star — click to make a wish"
          style={{ top: s.top, left: `${s.left}%`, "--len": `${s.len}px` } as React.CSSProperties}
          onClick={(e) => makeWish(e, s.id)}
          onAnimationEnd={() => setStars((all) => all.filter((x) => x.id !== s.id))}
        />
      ))}
      {wish && (
        <span key={wish.n} className="wish mono" style={{ left: wish.x, top: wish.y }} onAnimationEnd={() => setWish(null)}>
          ✦ wish #{wish.n} made
        </span>
      )}
    </>
  )
}
