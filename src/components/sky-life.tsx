"use client"

import { useEffect, useRef } from "react"
import type { SkyPhase } from "@/lib/sky-phase"

/*
 * What lives in the sky: kites by day, birds flying home at dusk, fireflies over the horizon at night.
 * The cursor is wind: it nudges kites and scatters birds.
 */

const FPS = 30
const TILE = { w: 6, h: 6.5 }
// Delhi's patangs: two-colour paper diamonds. fx/fy are fractions of the sky, anchor is where the string meets the ground.
const KITES = [
  { fx: 0.4, fy: 0.5, anchor: 0.3, a: "#e5484d", b: "#ffd166", size: 6 },
  { fx: 0.82, fy: 0.62, anchor: 0.93, a: "#0b8f6f", b: "#fff3d6", size: 5 },
  { fx: 0.14, fy: 0.42, anchor: 0.06, a: "#7c3aed", b: "#ff8fa3", size: 4 },
]
const FLIES = 22

type Bird = { slot: number; side: number; ox: number; oy: number; vx: number; vy: number; beat: number }

export function SkyLife({ phase }: { phase: SkyPhase | null }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx || !phase) return
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches
    let W = 0, hero = 400, font = "", ink = ""
    let raf = 0, last = 0
    const mouse = { x: -1e4, y: -1e4 }
    const gust = KITES.map(() => ({ x: 0, y: 0 }))
    const birds: Bird[] = Array.from({ length: phase === "sunset" ? 15 : 7 }, (_, i) => ({
      slot: Math.ceil(i / 2), side: i % 2 ? 1 : -1, ox: 0, oy: 0, vx: 0, vy: 0, beat: i * 0.9,
    }))
    const flies = Array.from({ length: FLIES }, (_, i) => ({ x: (i * 0.618) % 1, y: (i * 0.382) % 1, s: 0.4 + ((i * 0.27) % 1) }))

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const css = getComputedStyle(document.documentElement)
      const dpr = Math.min(devicePixelRatio || 1, 2)
      W = canvas.clientWidth
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(canvas.clientHeight * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      hero = parseFloat(css.getPropertyValue("--sky-hero")) || 400
      ink = css.getPropertyValue("--fg").trim()
      font = css.getPropertyValue("--font-geist-mono") || "monospace"
      if (rect.width) draw(reduced ? 4 : performance.now() / 1000)
    }

    const kite = (k: (typeof KITES)[number], i: number, t: number) => {
      const x0 = k.fx * W + Math.sin(t * 0.5 + i * 2) * 26
      const y0 = 70 + k.fy * (hero - 190) + Math.sin(t * 0.8 + i) * 12
      const away = Math.hypot(x0 - mouse.x, y0 - mouse.y)
      const push = Math.max(0, 1 - away / 150) * 46
      const g = gust[i]
      g.x += (((x0 - mouse.x) / (away || 1)) * push - g.x) * 0.06
      g.y += (((y0 - mouse.y) / (away || 1)) * push - g.y) * 0.06
      const x = x0 + g.x, y = y0 + g.y
      const lean = Math.sin(t * 0.9 + i * 2) * 1.6 + g.x * 0.08
      // string: a sagging run of dots down to the ground
      const ax = k.anchor * W, ay = hero - 24
      const mx = (x + ax) / 2 + (x - ax) * 0.12, my = (y + ay) / 2 + 34
      ctx.fillStyle = ink
      ctx.globalAlpha = 0.75
      const steps = Math.round(Math.hypot(ax - x, ay - y) / 8)
      for (let s = 1; s < steps; s++) {
        const p = s / steps, q = 1 - p
        ctx.fillRect(q * q * x + 2 * q * p * mx + p * p * ax, q * q * y + 2 * q * p * my + p * p * ay, 1.5, 1.5)
      }
      ctx.globalAlpha = 1
      for (let r = -k.size; r <= k.size; r++) {
        const half = k.size - Math.abs(r)
        for (let c = -half; c <= half; c++) {
          ctx.fillStyle = (c < 0) === r < 0 ? k.a : k.b
          ctx.fillRect(x + c * TILE.w - r * lean - TILE.w / 2, y + r * TILE.h - TILE.h / 2, TILE.w - 1, TILE.h - 1)
        }
      }
      // tail ribbons
      ctx.fillStyle = k.a
      for (let s = 1; s < 5; s++) ctx.fillRect(x - k.size * lean + Math.sin(t * 3 - s + i) * 2 * s, y + (k.size + s) * TILE.h, 3, 4)
    }

    const flock = (t: number, dt: number) => {
      const span = W + 420
      const dusk = phase === "sunset"
      const lx = W + 100 - ((t * (dusk ? 34 : 26) + span * 0.45) % span)
      const ly = 0.42 * hero + Math.sin(t * 0.3) * 18
      ctx.fillStyle = ink
      ctx.font = `bold 18px ${font}`
      ctx.textAlign = "center"
      for (const b of birds) {
        const hx = lx + b.slot * 24, hy = ly + b.slot * 11 * b.side
        const dx = hx + b.ox - mouse.x, dy = hy + b.oy - mouse.y, d = Math.hypot(dx, dy) || 1
        const scare = Math.max(0, 1 - d / 110) * 900
        b.vx += ((dx / d) * scare - b.ox * 3 - b.vx * 2) * dt
        b.vy += ((dy / d) * scare - b.oy * 3 - b.vy * 2) * dt
        b.ox += b.vx * dt
        b.oy += b.vy * dt
        ctx.fillText(Math.sin(t * 7 + b.beat) > 0 ? "v" : "~", hx + b.ox, hy + b.oy + Math.sin(t * 2 + b.beat) * 2)
      }
    }

    const draw = (t: number, dt = 0) => {
      ctx.clearRect(0, 0, W, canvas.clientHeight)
      if (phase === "dark") {
        for (const [i, f] of flies.entries()) {
          const glow = Math.max(0, Math.sin(t * f.s + i * 1.7))
          const x = f.x * W + Math.sin(t * 0.23 * f.s + i) * 40
          const y = hero - 120 + f.y * 210 + Math.cos(t * 0.31 * f.s + i * 2) * 18
          ctx.fillStyle = "#ffe08a"
          ctx.globalAlpha = glow * 0.16
          ctx.fillRect(x - 5, y - 5, 12, 12)
          ctx.globalAlpha = glow
          ctx.fillRect(x, y, 2.5, 2.5)
        }
        ctx.globalAlpha = 1
        return
      }
      flock(t, dt)
      if (phase === "light") KITES.slice(0, W < 640 ? 1 : 3).forEach((k, i) => kite(k, i, t))
    }

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (now - last < 1000 / FPS) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      draw(now / 1000, dt)
    }
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      mouse.x = e.clientX - rect.left
      mouse.y = e.clientY - rect.top
    }
    const ro = new ResizeObserver(resize)
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf)
      if (e.isIntersecting && !reduced) raf = requestAnimationFrame(loop)
    })
    ro.observe(canvas)
    io.observe(canvas)
    addEventListener("pointermove", onMove, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      removeEventListener("pointermove", onMove)
    }
  }, [phase])

  // keyed by phase so each sky's creatures fade in afresh
  return <canvas key={phase} ref={ref} className="sky-life" />
}
