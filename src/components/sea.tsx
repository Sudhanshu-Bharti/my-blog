"use client"

import { useEffect, useRef } from "react"
import { SKY_RAMP } from "@/vendor/ascii-sky/cells"
import type { SkyPhase } from "@/lib/sky-phase"
import { easeOut } from "@/lib/orb"
import { rippleAt, RIPPLE_LIFETIME, seaGlyph, waveAt, type Ripple } from "@/lib/sea"
import { ENGINE_FONT, hex, ORB, useSkyPhase, type RGB } from "./sky"

const LETTERS = SKY_RAMP.slice(-4) // the words are written in the sky's densest glyphs
const WATER = " .-~=" // horizontal strokes read as swell
// cells shrink on narrow screens so the words keep enough resolution to read
const cellFor = (width: number) => (width < 640 ? { w: 3, h: 5 } : { w: 6, h: 10 })
// Cowboy Bebop's end card — the line that closes every episode, so it closes the page too
const linesFor = (width: number) => (width < 640 ? ["see you", "space", "cowboy..."] : ["see you", "space cowboy..."])
const FPS = 30

type Palette = { deep: RGB; crest: RGB; word: RGB; glint: RGB; glintX: number }

const PALETTE: Record<SkyPhase, Omit<Palette, "glintX" | "glint">> = {
  light: { deep: hex("#2b6cb0"), crest: hex("#a9d3f0"), word: hex("#0f2f4d") },
  sunset: { deep: hex("#6b3f8f"), crest: hex("#f4a07a"), word: hex("#3b1730") },
  dark: { deep: hex("#20457f"), crest: hex("#5677ad"), word: hex("#e8eefb") },
}
const paletteFor = (phase: SkyPhase): Palette => ({
  ...PALETTE[phase],
  glint: ORB[phase].stops[phase === "dark" ? 0 : 1],
  glintX: ORB[phase].fx, // the streak of light sits right under the sun / moon
})
const mix = (a: RGB, b: RGB, p: number): RGB => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p]
const mixPalette = (a: Palette, b: Palette, p: number): Palette => ({
  deep: mix(a.deep, b.deep, p),
  crest: mix(a.crest, b.crest, p),
  word: mix(a.word, b.word, p),
  glint: mix(a.glint, b.glint, p),
  glintX: a.glintX + (b.glintX - a.glintX) * p,
})
const css = ([r, g, b]: RGB, a = 1) => `rgba(${r | 0},${g | 0},${b | 0},${a})`

/** The ground under the sky: an ASCII sea that mirrors the sky's phase, with a sign-off written in the water. */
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
    let word = new Uint8Array(0) // 2 inside the letters, 1 in the calm water hugging them
    const ripples: Ripple[] = []
    let visible = false, raf = 0, last = 0, lastTrail = 0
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
      // rasterise the words once, then sample it per cell
      const off = document.createElement("canvas")
      off.width = Math.ceil(rect.width)
      off.height = Math.ceil(rect.height)
      const o = off.getContext("2d", { willReadFrequently: true })
      word = new Uint8Array(cols * rows)
      if (!o) return
      const family = getComputedStyle(document.body).fontFamily
      o.font = `700 100px ${family}`
      const LINES = linesFor(rect.width)
      const widest = Math.max(...LINES.map((l) => o.measureText(l).width)) / 100
      const lineH = 1.02
      const size = Math.min((Math.min(rect.width, 1100) * 0.86) / widest, (rect.height * 0.74) / (LINES.length * lineH))
      o.font = `700 ${size}px ${family}`
      o.letterSpacing = `${-size * 0.03}px`
      o.textAlign = "center"
      o.textBaseline = "middle"
      const top = rect.height * 0.58 - ((LINES.length - 1) * size * lineH) / 2
      LINES.forEach((l, i) => o.fillText(l, rect.width / 2, top + i * size * lineH))
      const px = o.getImageData(0, 0, off.width, off.height).data
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          const x = Math.min(off.width - 1, Math.round(c * CELL_W + CELL_W / 2))
          const y = Math.min(off.height - 1, Math.round(r * CELL_H + CELL_H / 2))
          word[r * cols + c] = px[(y * off.width + x) * 4 + 3] > 110 ? 2 : 0
        }
      // dilate by one cell: the water right around each letter goes still so the words read
      const halo = word.slice()
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          if (word[r * cols + c]) continue
          for (let dr = -1; dr <= 1 && !halo[r * cols + c]; dr++)
            for (let dc = -2; dc <= 2; dc++) if (word[(r + dr) * cols + c + dc] === 2) { halo[r * cols + c] = 1; break }
        }
      word = halo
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
      for (let r = 0; r < rows; r++) {
        const depth = r / Math.max(1, rows - 1)
        const y = r * CELL_H
        const glintHalf = 10 + depth * 70 // the light path widens towards the shore
        for (let c = 0; c < cols; c++) {
          const x = c * CELL_W
          let rip = 0
          for (const rp of ripples) rip += rippleAt(rp, x, y, t)
          const cell = word[r * cols + c]
          const inWord = cell === 2
          let d = waveAt(c, r, rows, t) + rip * 0.55
          let colour: RGB
          let glyph: string
          let alpha = 1
          const dx = Math.abs(x - gx)
          if (inWord) {
            glyph = seaGlyph(Math.min(1, 0.45 + d * 0.55 + rip * 0.3), LETTERS)
            colour = mix(pal.word, pal.crest, Math.max(0, Math.min(0.55, (1 - d) * 0.5 + Math.abs(rip) * 0.6)))
          } else if (dx < glintHalf && Math.sin(t * 5 + r * 1.7 + c * 0.9) > 0.15 - depth * 0.3) {
            glyph = rip > 0.2 ? "=" : "-"
            colour = pal.glint
            alpha = 0.55 + 0.45 * (1 - dx / glintHalf)
          } else {
            d -= cell === 1 ? 0.55 : 0.22 // open water reads sparser than the letters, and stills around them
            glyph = seaGlyph(d, WATER)
            if (glyph === " ") continue
            colour = mix(pal.deep, pal.crest, Math.max(0, Math.min(1, d + rip)))
            alpha = 0.45 + d * 0.55
          }
          ctx.fillStyle = css(colour, alpha)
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

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) start()
      else stop()
    })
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
    document.fonts?.ready.then(resize) // the words are rasterised with the page font; redo once it has loaded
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
