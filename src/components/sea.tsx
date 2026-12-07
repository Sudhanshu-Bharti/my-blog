"use client"

import { useEffect, useRef } from "react"
import { swellGlyph } from "@/lib/sea"
import { Waves } from "@/lib/physics"
import type { SkyPhase } from "@/lib/sky-phase"
import { ENGINE_FONT, ORB, orbNow, useSkyPhase, type RGB } from "./sky"

/*
 * The footer sea, drawn like an instrument: a perspective swell rendered only as line strokes in the page's
 * accent, on a transparent ground, so it reads in every sky phase. A ripple-tank simulation sits on top — drag to
 * cut a wake, click to drop a stone — and the sun or moon lays its glint under wherever it stands.
 */

const cellFor = (width: number) => (width < 640 ? { w: 5, h: 8 } : { w: 6, h: 9.75 })
const LINES = 24 // swell lines from horizon to shore
const FPS = 30
const GRAVITY = 520

type Drop = { x: number; y: number; vx: number; vy: number; floor: number }
const rgb = ([r, g, b]: RGB, a = 1) => `rgba(${r | 0},${g | 0},${b | 0},${a})`

export function Sea() {
  const ref = useRef<HTMLCanvasElement>(null)
  const [phase] = useSkyPhase()
  const phaseRef = useRef<SkyPhase>("light")
  useEffect(() => {
    if (phase) phaseRef.current = phase
  }, [phase])

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches
    let cols = 0, rows = 0, dpr = 1, W = 0, H = 0, CW = 6, CH = 9.75
    let waves = new Waves(1, 1)
    const spray: Drop[] = []
    let raf = 0, last = 0, lastT = 0, idle = 0
    let pointer: { x: number; y: number; t: number } | null = null
    const t0 = performance.now()

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      if (rect.width < 1) return
      W = rect.width
      H = rect.height
      ;({ w: CW, h: CH } = cellFor(W))
      dpr = Math.min(devicePixelRatio || 1, 2)
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
      cols = Math.ceil(W / CW)
      rows = Math.ceil(H / CH)
      waves = new Waves(cols, rows, 0.982)
      draw(performance.now())
    }

    const draw = (now: number) => {
      if (!cols) return
      const t = reduced ? 4 : (now - t0) / 1000
      const dt = Math.min(0.1, lastT ? t - lastT : 1 / FPS)
      lastT = t
      if (!reduced) {
        idle += dt
        if (idle > 0.5) {
          idle = 0
          waves.drop(Math.random() * cols, 2 + Math.random() * (rows - 4), 0.18) // the sea is never quite still
        }
        for (let i = spray.length - 1; i >= 0; i--) {
          const d = spray[i]
          d.vy += GRAVITY * dt
          d.x += d.vx * dt
          d.y += d.vy * dt
          if (d.vy > 0 && d.y >= d.floor) {
            waves.drop(d.x / CW, d.y / CH, 0.6)
            spray.splice(i, 1)
          }
        }
        waves.step()
        waves.step()
      }

      const css = getComputedStyle(document.documentElement)
      const ink = css.getPropertyValue("--mid").trim() || "#777"
      const accent = css.getPropertyValue("--accent").trim() || "#2563eb"
      const p = phaseRef.current
      const glint = rgb(ORB[p].stops[p === "dark" ? 0 : p === "sunset" ? 1 : 2])
      const gx = orbNow.fx * W

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      ctx.font = `bold ${CH}px ${ENGINE_FONT}`
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      // swell lines, packed at the horizon and opening towards the shore; glyphs sit at fractional heights so each
      // line is one unbroken curve, bright on its crests
      for (let k = 0; k < LINES; k++) {
        const d = k / (LINES - 1)
        const z = 1 / (0.22 + 0.78 * d)
        const base = H * (0.06 + 0.88 * Math.pow(d, 1.45))
        const amp = 1.5 + 11 * d
        const row = Math.min(rows - 1, Math.round(base / CH))
        let prev = NaN
        for (let c = 0; c < cols; c++) {
          const x = c * CW + CW / 2
          const X = ((x - W / 2) / 240) * z
          const swell = Math.sin(X * 1.1 + k * 0.42 - t * 0.7) * 0.65 + Math.sin(X * 2.7 - k * 0.9 - t * 1.2) * 0.35
          const rip = waves.h[row * cols + c]
          const y = base - swell * amp + rip * (4 + 12 * d)
          const g = swellGlyph(Number.isNaN(prev) ? 0 : y - prev, CW)
          prev = y
          const half = 14 + d * 110
          const dx = Math.abs(x - gx)
          const lit = dx < half && Math.sin(t * 3 + k * 1.9 + c * 0.35) > dx / half - 0.5
          const stirred = Math.abs(rip) > 0.08
          ctx.globalAlpha = lit ? 1 : Math.min(1, (0.16 + 0.25 * (swell + 1)) * (0.5 + 0.7 * d) * (stirred ? 2 : 1))
          ctx.fillStyle = lit ? glint : accent
          ctx.fillText(g, x, y)
        }
      }
      ctx.globalAlpha = 1

      // spray
      ctx.fillStyle = accent
      for (const d of spray) ctx.fillText(d.vy < 0 ? "'" : ".", d.x, d.y)

      // instrument readout under the cursor
      if (pointer && !reduced) {
        const pc = Math.min(cols - 1, Math.max(0, Math.round(pointer.x / CW)))
        const pr = Math.min(rows - 1, Math.max(0, Math.round(pointer.y / CH)))
        const h = -waves.h[pr * cols + pc]
        const right = pointer.x > W - 180
        ctx.fillStyle = accent
        ctx.fillText("+", pointer.x, pointer.y)
        ctx.font = `11px ${ENGINE_FONT}`
        ctx.textAlign = right ? "right" : "left"
        ctx.fillStyle = ink
        const near = Math.max(0.05, pointer.y / H)
        ctx.fillText(
          `x ${(pointer.x / W).toFixed(3)}  z ${(1 / (0.08 + 0.92 * near)).toFixed(2)}  h ${h >= 0 ? "+" : ""}${h.toFixed(2)}`,
          pointer.x + (right ? -12 : 12),
          pointer.y - 12,
        )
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
      return { x: e.clientX - rect.left, y: e.clientY - rect.top, t: performance.now() }
    }
    const onMove = (e: PointerEvent) => {
      const p = at(e)
      // drag through the water: the faster you move, the bigger the wake
      if (pointer) {
        const speed = Math.hypot(p.x - pointer.x, p.y - pointer.y) / Math.max(1, p.t - pointer.t)
        waves.drop(p.x / CW, p.y / CH, Math.min(1.4, speed * 0.9))
      }
      pointer = p
    }
    const onDown = (e: PointerEvent) => {
      const p = at(e)
      waves.drop(p.x / CW, p.y / CH, 3, 2)
      for (let i = 0; i < 16; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.6
        const v = 110 + Math.random() * 160
        spray.push({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, floor: p.y + (Math.random() - 0.3) * 18 })
      }
    }
    const onLeave = () => (pointer = null)

    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()))
    const ro = new ResizeObserver(resize)
    io.observe(canvas)
    ro.observe(canvas)
    canvas.addEventListener("pointermove", onMove)
    canvas.addEventListener("pointerdown", onDown)
    canvas.addEventListener("pointerleave", onLeave)
    return () => {
      stop()
      io.disconnect()
      ro.disconnect()
      canvas.removeEventListener("pointermove", onMove)
      canvas.removeEventListener("pointerdown", onDown)
      canvas.removeEventListener("pointerleave", onLeave)
    }
  }, [])

  return <canvas ref={ref} className="sea" aria-hidden="true" />
}
