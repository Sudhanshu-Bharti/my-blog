"use client"

import { useEffect, useRef } from "react"
import { contourGlyph } from "@/lib/sea"
import { Waves } from "@/lib/physics"
import type { SkyPhase } from "@/lib/sky-phase"
import { ENGINE_FONT, ORB, useSkyPhase, type RGB } from "./sky"

/*
 * The footer sea, drawn like an instrument: a perspective swell rendered only as contour strokes in the page's
 * ink, on a transparent ground, so it reads in every sky phase. A ripple-tank simulation sits on top — drag to
 * cut a wake, click to drop a stone — and the sun or moon lays its glint down the middle.
 */

const cellFor = (width: number) => (width < 640 ? { w: 5, h: 8 } : { w: 6, h: 9.75 })
const STEP = 0.32 // depth between swell lines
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
    let V = new Float32Array(0)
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
      V = new Float32Array(cols * rows)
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

      // the field: a perspective swell (far rows compress towards the horizon) plus the ripples
      for (let r = 0; r < rows; r++) {
        const near = (r + 0.5) / rows
        const z = 1 / (0.08 + 0.92 * near) // depth: large at the horizon (top), 1 at the shore
        for (let c = 0; c < cols; c++) {
          const X = ((c - cols / 2) / cols) * z * 5
          // mostly depth, so the isolines run parallel to the horizon like a wireframe swell; the sines make them roll
          const swell = 0.22 * Math.sin(X * 0.9 + z * 1.3 - t * 0.8) + 0.09 * Math.sin(X * 2.3 - t * 1.3 + z * 2.1)
          V[r * cols + c] = z + swell * (0.4 + 0.6 * near) + waves.h[r * cols + c] * 0.5
        }
      }

      const css = getComputedStyle(document.documentElement)
      const ink = css.getPropertyValue("--mid").trim() || "#777"
      const accent = css.getPropertyValue("--accent").trim() || "#2563eb"
      const p = phaseRef.current
      const glint = ORB[p].stops[p === "dark" ? 0 : 1]
      const gx = ORB[p].fx * W

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      ctx.font = `${CH * 0.92}px ${ENGINE_FONT}`
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      for (let r = 1; r < rows - 1; r++) {
        const near = r / rows
        const y = r * CH + CH / 2
        const glintHalf = 8 + near * 90
        for (let c = 1; c < cols - 1; c++) {
          const i = r * cols + c
          const g = contourGlyph(V[i], STEP, V[i + 1] - V[i - 1], V[i + cols] - V[i - cols])
          const x = c * CW + CW / 2
          const dx = Math.abs(x - gx)
          const lit = dx < glintHalf && Math.sin(t * 4 + r * 1.9 + c * 0.7) > 0.2 - near * 0.4
          if (g === " " && !lit) continue
          const rip = Math.abs(waves.h[i])
          if (lit) {
            ctx.fillStyle = rgb(glint, (0.35 + 0.65 * (1 - dx / glintHalf)) * (0.5 + near * 0.5))
            ctx.fillText(g === " " ? "-" : g, x, y)
          } else {
            ctx.globalAlpha = Math.min(1, (0.18 + near * 0.82) * (rip > 0.08 ? 1.4 : 1))
            ctx.fillStyle = rip > 0.08 ? accent : ink
            ctx.fillText(g, x, y)
            ctx.globalAlpha = 1
          }
        }
      }

      // spray
      ctx.fillStyle = accent
      for (const d of spray) ctx.fillText(d.vy < 0 ? "'" : ".", d.x, d.y)

      // instrument readout under the cursor
      if (pointer && !reduced) {
        const pc = Math.min(cols - 1, Math.max(0, Math.round(pointer.x / CW)))
        const pr = Math.min(rows - 1, Math.max(0, Math.round(pointer.y / CH)))
        const h = V[pr * cols + pc]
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
