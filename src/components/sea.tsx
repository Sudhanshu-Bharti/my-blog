"use client"

import { useEffect, useRef } from "react"
import type { SkyPhase } from "@/lib/sky-phase"
import { easeOut } from "@/lib/orb"
import { rippleAt, RIPPLE_LIFETIME, seaGlyph, TRAIN, trainX, waveAt, type Ripple } from "@/lib/sea"
import { ENGINE_FONT, hex, ORB, useSkyPhase, type RGB } from "./sky"

const WATER = " .-~=" // horizontal strokes read as swell
// cells are finer on narrow screens so the train keeps its shape
const cellFor = (width: number) => (width < 640 ? { w: 4, h: 7 } : { w: 6, h: 10 })
const FPS = 30
const TRAIN_SPEED = 3.2 // cells per second: an unhurried crossing
const WATERLINE = 0.5 // fraction of the sea's height where the track runs, just under the surface
const TRAIN_W = TRAIN[0].length
const TRAIN_H = TRAIN.length

type Palette = { deep: RGB; crest: RGB; ink: RGB; glint: RGB; glintX: number; lamps: number }

const PALETTE: Record<SkyPhase, Omit<Palette, "glintX" | "glint">> = {
  light: { deep: hex("#2b6cb0"), crest: hex("#a9d3f0"), ink: hex("#1d3d5c"), lamps: 0 },
  sunset: { deep: hex("#6b3f8f"), crest: hex("#f4a07a"), ink: hex("#3b1730"), lamps: 0.7 },
  dark: { deep: hex("#20457f"), crest: hex("#5677ad"), ink: hex("#aab8d6"), lamps: 1 },
}
const LAMP = hex("#ffd27a")
const paletteFor = (phase: SkyPhase): Palette => ({
  ...PALETTE[phase],
  glint: ORB[phase].stops[phase === "dark" ? 0 : 1],
  glintX: ORB[phase].fx, // the streak of light sits right under the sun / moon
})
const mix = (a: RGB, b: RGB, p: number): RGB => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p]
const mixPalette = (a: Palette, b: Palette, p: number): Palette => ({
  deep: mix(a.deep, b.deep, p),
  crest: mix(a.crest, b.crest, p),
  ink: mix(a.ink, b.ink, p),
  glint: mix(a.glint, b.glint, p),
  glintX: a.glintX + (b.glintX - a.glintX) * p,
  lamps: a.lamps + (b.lamps - a.lamps) * p,
})
const css = ([r, g, b]: RGB, a = 1) => `rgba(${r | 0},${g | 0},${b | 0},${a})`
// car bodies (rows with walls) are solid: water must not show through between the windows
const SOLID = TRAIN.map((row) => (row.includes("|") ? [row.indexOf("|"), row.lastIndexOf("|")] : [1, 0]))
const POLE_COL = TRAIN[0].indexOf("/")
const isWindow = (row: string, i: number) => (row[i] === "[" && row[i + 1] === "]") || (row[i] === "]" && row[i - 1] === "[")

/** The ground under the sky: an ASCII sea that mirrors the sky's phase, with a little train crossing it on a sunken track. */
export function Sea() {
  const ref = useRef<HTMLCanvasElement>(null)
  const [phase] = useSkyPhase()
  const palette = useRef<Palette | null>(null)
  const fade = useRef<{ from: Palette; to: Palette; start: number } | null>(null)
  const dirty = useRef(true)

  useEffect(() => {
    if (!phase) return
    const to = paletteFor(phase)
    const from = palette.current
    if (!from) palette.current = to
    else fade.current = { from, to, start: performance.now() }
    dirty.current = true
  }, [phase])

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches
    let cols = 0, rows = 0, dpr = 1, width = 0
    let CELL_W = 6, CELL_H = 10
    const ripples: Ripple[] = []
    let raf = 0, last = 0, lastTrail = 0
    const t0 = performance.now()

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      if (rect.width < 1) return
      width = rect.width
      ;({ w: CELL_W, h: CELL_H } = cellFor(rect.width))
      dpr = Math.min(devicePixelRatio || 1, 2)
      canvas.width = Math.round(rect.width * dpr)
      canvas.height = Math.round(rect.height * dpr)
      cols = Math.ceil(rect.width / CELL_W)
      rows = Math.ceil(rect.height / CELL_H)
      draw(performance.now())
    }

    const draw = (now: number) => {
      if (!cols) return
      const f = fade.current
      if (f) {
        const p = easeOut(Math.min(1, (now - f.start) / 1200))
        palette.current = mixPalette(f.from, f.to, p)
        if (p >= 1) fade.current = null
      }
      const pal = palette.current
      if (!pal) return
      const t = reduced ? 0 : (now - t0) / 1000
      while (ripples.length && t - ripples[0].born > RIPPLE_LIFETIME) ripples.shift()
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, rows * CELL_H)
      ctx.font = `bold ${CELL_H * 0.92}px ${ENGINE_FONT}`
      ctx.textBaseline = "top"

      const gx = pal.glintX * width
      const water = Math.round(rows * WATERLINE) // the train's bottom row sits on this line
      const top = water - TRAIN_H + 1
      const tx = reduced ? Math.round((cols - TRAIN_W) / 2) : Math.floor(trainX(t, cols, TRAIN_SPEED))
      const lamp = mix(pal.ink, LAMP, pal.lamps)

      for (let r = 0; r < rows; r++) {
        const depth = r / Math.max(1, rows - 1)
        const y = r * CELL_H
        const glintHalf = 10 + depth * 70 // the light path widens towards the shore
        for (let c = 0; c < cols; c++) {
          const x = c * CELL_W
          let rip = 0
          for (const rp of ripples) rip += rippleAt(rp, x, y, t)

          // the train itself
          const tr = r - top
          const tc = c - tx
          if (tr >= 0 && tr < TRAIN_H && tc >= 0 && tc < TRAIN_W && TRAIN[tr][tc] === " " && tc >= SOLID[tr][0] && tc <= SOLID[tr][1]) continue
          // after dusk the pantograph throws the odd spark off the wire
          if (tr === -1 && tc === POLE_COL && pal.lamps > 0.5 && Math.sin(t * 11) * Math.sin(t * 4.3) > 0.55) {
            ctx.fillStyle = css(LAMP, pal.lamps)
            ctx.shadowColor = css(LAMP, 0.9)
            ctx.shadowBlur = 8
            ctx.fillText("*", x, y)
            ctx.shadowBlur = 0
            continue
          }
          if (tr >= 0 && tr < TRAIN_H && tc >= 0 && tc < TRAIN_W && TRAIN[tr][tc] !== " ") {
            const row = TRAIN[tr]
            const lit = isWindow(row, tc)
            ctx.fillStyle = css(lit ? lamp : pal.ink, lit ? 0.55 + 0.45 * pal.lamps : 1)
            if (lit && pal.lamps > 0.2) {
              ctx.shadowColor = css(LAMP, 0.8 * pal.lamps)
              ctx.shadowBlur = 6
            }
            ctx.fillText(row[tc], x, y)
            ctx.shadowBlur = 0
            continue
          }

          // its reflection: the train upside down below the track, shaken by the swell and by your ripples
          const rr = r - water - 1
          if (rr >= 0 && rr < TRAIN_H) {
            const src = TRAIN[TRAIN_H - 1 - rr]
            const wobble = Math.round(Math.sin(t * 2.2 + r * 1.3) * (0.6 + rr * 0.4) + rip * 3)
            const sc = c - tx - wobble
            if (sc >= 0 && sc < TRAIN_W && src[sc] !== " " && Math.sin(t * 3 + c * 0.7 + r) > -0.6) {
              const lit = isWindow(src, sc)
              const fadeOut = 1 - rr / TRAIN_H
              ctx.fillStyle = css(lit ? lamp : mix(pal.ink, pal.crest, 0.45), (lit ? 0.5 : 0.3) * fadeOut)
              ctx.fillText(lit ? "=" : src[sc] === "|" ? "!" : "~", x, y)
              continue
            }
          }

          // the sunken track: a faint line through the water
          if (r === water + 1 && (c - tx < 0 || c - tx >= TRAIN_W) && c % 2 === 0) {
            ctx.fillStyle = css(mix(pal.deep, pal.ink, 0.4), 0.35)
            ctx.fillText("_", x, y - CELL_H * 0.5)
          }

          const dx = Math.abs(x - gx)
          let d = waveAt(c, r, rows, t) + rip * 0.55
          if (dx < glintHalf && Math.sin(t * 5 + r * 1.7 + c * 0.9) > 0.15 - depth * 0.3) {
            ctx.fillStyle = css(pal.glint, 0.55 + 0.45 * (1 - dx / glintHalf))
            ctx.fillText(rip > 0.2 ? "=" : "-", x, y)
            continue
          }
          d -= 0.22 // open water stays sparse so the train reads
          const glyph = seaGlyph(d, WATER)
          if (glyph === " ") continue
          ctx.fillStyle = css(mix(pal.deep, pal.crest, Math.max(0, Math.min(1, d + rip))), 0.45 + d * 0.55)
          ctx.fillText(glyph, x, y)
        }
      }
    }

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (now - last < 1000 / FPS) return
      last = now
      draw(now)
    }
    const start = () => {
      if (!raf && !reduced) raf = requestAnimationFrame(loop)
    }
    const stop = () => {
      cancelAnimationFrame(raf)
      raf = 0
    }

    const at = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      return { x: e.clientX - rect.left, y: e.clientY - rect.top, t: (performance.now() - t0) / 1000 }
    }
    const onMove = (e: PointerEvent) => {
      const p = at(e)
      if (p.t - lastTrail < 0.09) return // a wake, not a flood
      lastTrail = p.t
      ripples.push({ x: p.x, y: p.y, born: p.t, amp: 0.45 })
      if (ripples.length > 14) ripples.shift()
    }
    const onDown = (e: PointerEvent) => {
      const p = at(e)
      ripples.push({ x: p.x, y: p.y, born: p.t, amp: 1.1 }, { x: p.x, y: p.y, born: p.t + 0.25, amp: 0.6 })
    }

    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()))
    const ro = new ResizeObserver(resize)
    io.observe(canvas)
    ro.observe(canvas)
    canvas.addEventListener("pointermove", onMove)
    canvas.addEventListener("pointerdown", onDown)
    // repaint for a phase change even when the loop is paused (reduced motion / off-screen)
    const repaint = setInterval(() => {
      if (raf || !(dirty.current || fade.current)) return
      dirty.current = false
      draw(performance.now())
    }, 100)
    return () => {
      stop()
      io.disconnect()
      ro.disconnect()
      clearInterval(repaint)
      canvas.removeEventListener("pointermove", onMove)
      canvas.removeEventListener("pointerdown", onDown)
    }
  }, [])

  return <canvas ref={ref} className="sea" aria-hidden="true" />
}
