"use client"

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react"
import { mountSky, sky as SKY_CELL, SKY_WIDTH, type MountedSky } from "@/vendor/ascii-sky"
import { GLYPHS, SKY_RAMP } from "@/vendor/ascii-sky/cells"
import { fitGlyphs } from "@/vendor/ascii-sky/engine"
import { layoutGrid } from "@/vendor/ascii-sky/shade"
import { istDigits, PHASES, phaseForHour, type SkyPhase } from "@/lib/sky-phase"
import { moonLit, moonPhase, orbAt } from "@/lib/almanac"
import { arcPoint, easeOut, orbCell } from "@/lib/orb"
import { CommitStars } from "./commit-stars"
import { SkyLife } from "./sky-life"

type SkyState = [phase: SkyPhase | null, cycle: () => void, set: (phase: SkyPhase) => void]

const SkyContext = createContext<SkyState>([null, () => {}, () => {}])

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

  return <SkyContext.Provider value={[phase, cycle, setPhase]}>{children}</SkyContext.Provider>
}

export function Sky() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const skyRef = useRef<MountedSky | undefined>(undefined)
  const [phase, , setPhase] = useSkyPhase()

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
        {phase === "dark" && <CommitStars username="sudhanshu-bharti" />}
        <SkyLife phase={phase} />
        <SkyOrb phase={phase} setPhase={setPhase} />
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
    dispatchEvent(new CustomEvent("wish", { detail: n })) // the footer keeps a live count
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

// ── Sun / moon, drawn as the sky's own glyphs on the sky's own cell grid ──────────────────────

export type RGB = [number, number, number]
type OrbLook = { x: number; y: number; r: number; stops: [RGB, RGB, RGB]; moon: number }

export const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB
export const ORB: Record<SkyPhase, Omit<OrbLook, "x" | "y">> = {
  light: { r: 52, stops: [hex("#fff6cf"), hex("#ffe08a"), hex("#ffc95c")], moon: 0 },
  sunset: { r: 70, stops: [hex("#ffe0b0"), hex("#ff9d5c"), hex("#e8603c")], moon: 0 },
  dark: { r: 48, stops: [hex("#fdfdf6"), hex("#e4e6da"), hex("#c3c7ba")], moon: 1 },
}
/** Where the orb is now, as a fraction of the sky width; the sea reads it to lay its glint. */
export const orbNow = { fx: 0.5 }
// the hour a phase is shown at when it isn't the real one
const SHOWN_HOUR: Record<SkyPhase, number> = { light: 14.5, sunset: 17.6, dark: 22.5 }
const ZENITH = 112 // css px from the top, clear of the nav
const horizon = () => (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--sky-hero")) || 380) - 70
export const ENGINE_FONT = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" // = FONT in vendor engine.ts
const MOVE_MS = 1200
const LIFT = 120

const lookFor = (phase: SkyPhase, width: number): OrbLook => {
  const [h, m] = [istDigits().slice(0, 2), istDigits().slice(2)].map(Number)
  const { fx, alt } = orbAt(phaseForHour(h) === phase ? h + m / 60 : SHOWN_HOUR[phase])
  const low = horizon()
  return { ...ORB[phase], x: fx * width, y: low - Math.max(0.12, alt) * (low - ZENITH) }
}
const mixN = (a: number, b: number, p: number) => a + (b - a) * p
export const mixRGB = (a: RGB, b: RGB, p: number): RGB => [mixN(a[0], b[0], p), mixN(a[1], b[1], p), mixN(a[2], b[2], p)]
export const cellHash = (c: number, r: number) => {
  const v = Math.sin(c * 12.9898 + r * 78.233) * 43758.5453
  return v - Math.floor(v)
}

/** The sun or moon at its real place. Grab it: low is dusk, and pulled under the horizon the other one rises. */
function SkyOrb({ phase, setPhase }: { phase: SkyPhase | null; setPhase: (p: SkyPhase) => void }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const grab = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const look = useRef<OrbLook | null>(null)
  const redraw = useRef<() => void>(() => {})

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    let grid: ReturnType<typeof layoutGrid> | null = null
    let fit = { size: 0, x: 0, y: 0 }
    const cell = { width: SKY_CELL.cellWidth, height: SKY_CELL.cellHeight }
    // a slim crescent even at new moon, so there is always a moon to look at
    const age = Math.min(0.86, Math.max(0.14, moonPhase()))

    // same glyph fitting the engine does, so orb glyphs match the sky's glyphs exactly
    ctx.font = `bold 100px ${ENGINE_FONT}`
    const ink = GLYPHS.map((g) => ctx.measureText(g)).reduce(
      (k, m) => ({
        up: Math.max(k.up, m.actualBoundingBoxAscent),
        down: Math.max(k.down, m.actualBoundingBoxDescent),
        left: Math.max(k.left, m.actualBoundingBoxLeft),
        right: Math.max(k.right, m.actualBoundingBoxRight),
      }),
      { up: 0, down: 0, left: 0, right: 0 },
    )
    fit = fitGlyphs(ink, cell.width, cell.height)

    const draw = () => {
      const o = look.current
      if (!grid) return
      const { dpr } = grid
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      if (!o) return
      orbNow.fx = o.x / (canvas.width / dpr)
      if (grab.current) grab.current.style.transform = `translate(${o.x}px, ${o.y}px)`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.font = `bold ${fit.size}px ${ENGINE_FONT}`
      ctx.textBaseline = "alphabetic"
      const reach = o.r * 2
      const r0 = Math.max(0, Math.floor((o.y - reach) / cell.height))
      const r1 = Math.min(grid.rows - 1, Math.ceil((o.y + reach) / cell.height))
      for (let row = r0; row <= r1; row++) {
        const top = grid.rowTop[row] / dpr
        const cy = top + grid.rowHeight[row] / dpr / 2
        for (let col = 0; col < grid.columns; col++) {
          const left = grid.columnLeft[col] / dpr
          const cx = left + grid.columnWidth[col] / dpr / 2
          if (Math.abs(cx - o.x) > reach) continue
          const d = Math.hypot(cx - o.x, cy - o.y) / o.r
          const hit = orbCell(d, cellHash(col, row), SKY_RAMP)
          if (!hit) continue
          // each orb cell replaces the sky cell in the sky's own language: a tinted tile with a deeper glyph,
          // leaving the engine's 1px cell gap (GAP in engine.ts) so the grid reads unbroken
          const w = grid.columnWidth[col] / dpr
          const h = grid.rowHeight[row] / dpr
          if (hit.tone === 2) {
            const [r, g, b] = o.stops[0]
            ctx.fillStyle = `rgba(${r | 0},${g | 0},${b | 0},${((0.55 - 0.35 * o.moon) * (2 - d)).toFixed(3)})`
            ctx.fillRect(left + 1, top + 1, w - 1, h - 1)
            continue
          }
          const glyph = hit.glyph
          // moon: past tonight's real terminator the sky shows through with only a faint earthshine
          if (o.moon > 0 && !moonLit((cx - o.x) / o.r, (cy - o.y) / o.r, age)) {
            const [r, g, b] = o.stops[2]
            ctx.fillStyle = `rgba(${r | 0},${g | 0},${b | 0},${(0.1 * o.moon + (1 - o.moon)).toFixed(3)})`
            ctx.fillRect(left + 1, top + 1, w - 1, h - 1)
            if (o.moon > 0.5) continue
          }
          const tileAlpha = 1
          const [tr, tg, tb] = hit.tone === 0 ? o.stops[0] : mixRGB(o.stops[0], o.stops[1], hit.mix)
          ctx.fillStyle = `rgba(${tr | 0},${tg | 0},${tb | 0},${tileAlpha})`
          ctx.fillRect(left + 1, top + 1, w - 1, h - 1)
          const [ir, ig, ib] = mixRGB(o.stops[2], [40, 20, 0], 0.18 + 0.12 * hit.mix)
          ctx.fillStyle = `rgba(${ir | 0},${ig | 0},${ib | 0},${tileAlpha < 1 ? 0.5 : 1})`
          ctx.fillText(glyph, left + fit.x, top + fit.y)
        }
      }
    }
    redraw.current = draw

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      if (rect.width < 1 || rect.height < 1) return
      const dpr = Math.min(window.devicePixelRatio || 1, 3)
      canvas.width = Math.round(rect.width * dpr)
      canvas.height = Math.round(rect.height * dpr)
      grid = layoutGrid(rect.width, rect.height, dpr, SKY_WIDTH, cell, 0)
      const phaseNow = document.documentElement.dataset.sky as SkyPhase | undefined
      if (look.current && phaseNow && ORB[phaseNow]) look.current = lookFor(phaseNow, rect.width)
      draw()
    }
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    resize()
    return () => ro.disconnect()
  }, [])

  // phase change: travel along an arc to the new place, easing with --ease
  useEffect(() => {
    const canvas = ref.current
    if (!phase || !canvas) return
    const width = canvas.getBoundingClientRect().width
    const to = lookFor(phase, width)
    const from = look.current
    if (!from || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      look.current = to
      redraw.current()
      return
    }
    let raf = 0
    const travels = !dragging.current // mid-drag only the look changes; the hand decides the place
    const start = performance.now()
    const step = (now: number) => {
      const p = easeOut(Math.min(1, (now - start) / MOVE_MS))
      const at = arcPoint({ x: from.x, y: from.y }, { x: to.x, y: to.y }, p, LIFT)
      const here = travels && !dragging.current ? at : look.current ?? at
      look.current = {
        x: here.x,
        y: here.y,
        r: mixN(from.r, to.r, p),
        moon: mixN(from.moon, to.moon, p),
        stops: [mixRGB(from.stops[0], to.stops[0], p), mixRGB(from.stops[1], to.stops[1], p), mixRGB(from.stops[2], to.stops[2], p)],
      }
      redraw.current()
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [phase])

  const onMove = (e: React.PointerEvent) => {
    const canvas = ref.current
    if (!dragging.current || !canvas || !look.current) return
    const rect = canvas.getBoundingClientRect()
    const y = Math.max(40, e.clientY - rect.top)
    look.current = { ...look.current, x: e.clientX - rect.left, y }
    redraw.current()
    const mid = (ZENITH + horizon()) / 2
    // a dead band around the middle, so resting on the line doesn't flicker between day and dusk
    if (phase === "light" && y > mid + 24) setPhase("sunset")
    if (phase === "sunset" && y < mid - 24) setPhase("light")
  }
  const onDrop = () => {
    if (!dragging.current) return
    dragging.current = false
    if (look.current && look.current.y > horizon() + 12) setPhase(phase === "dark" ? "light" : "dark")
  }

  return (
    <>
      <canvas ref={ref} className="sky-orb" />
      <div
        ref={grab}
        className="grab"
        onPointerDown={(e) => {
          e.preventDefault() // no text selection while dragging
          dragging.current = true
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={onMove}
        onPointerUp={onDrop}
        onPointerCancel={onDrop}
      />
    </>
  )
}
