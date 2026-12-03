"use client"

import { useEffect, useRef } from "react"
import type { SkyPhase } from "@/lib/sky-phase"
import { easeOut } from "@/lib/orb"
import { cellGlyph, rippleAt, RIPPLE_LIFETIME, trainX, type Ripple } from "@/lib/sea"
import { ENGINE_FONT, hex, ORB, useSkyPhase, type RGB } from "./sky"

/*
 * The footer is a small painted scene — a tram crossing a shallow sea on a sunken track, telegraph poles,
 * islands, clouds and their reflections — rendered every frame into a tiny offscreen canvas at one pixel
 * per cell, then converted to ASCII the way image→ASCII generators do: brightness-mapped density, contour
 * strokes where the image has edges, and each glyph coloured from the pixel under it.
 */

// the header sky's own cell (ascii-sky: 6 × 9.75) so footer and header read as one picture; a little finer on phones
const cellFor = (width: number) => (width < 640 ? { w: 4.5, h: 7.3 } : { w: 6, h: 9.75 })
const FPS = 24
const SLOW_MS = 28 // if a frame costs more than this, halve the frame rate
const CAR = 132 // px
const CARS = 3
const TRAIN_LEN = CARS * CAR + (CARS - 1) * 6
const TRAIN_SPEED = 38 // px/s
const POLE_EVERY = 170

type Pal = {
  skyTop: RGB; skyLow: RGB; cloud: RGB; cloudShade: RGB; far: RGB
  waterTop: RGB; waterDeep: RGB; foam: RGB; train: RGB; roof: RGB; stripe: RGB; window: RGB; pole: RGB; glint: RGB
  lamps: number; glintX: number; night: number
}
type Base = Omit<Pal, "glint" | "glintX">

// Light pages turn dark pixels into dense glyphs, dark pages turn bright pixels dense — so the day scene is
// painted with a dark tram on pale water, and the night scene is painted bright enough to register at all.
const PAL: Record<SkyPhase, Base> = {
  light: {
    skyTop: hex("#6fb3e8"), skyLow: hex("#dcefFa"), cloud: hex("#ffffff"), cloudShade: hex("#bcd3e6"), far: hex("#5b86a3"),
    waterTop: hex("#79b9e4"), waterDeep: hex("#2a67a6"), foam: hex("#e6f5ff"), train: hex("#f2ebda"), roof: hex("#566173"),
    stripe: hex("#c4473a"), window: hex("#2b4562"), pole: hex("#3a4553"), lamps: 0, night: 0,
  },
  sunset: {
    skyTop: hex("#5b479a"), skyLow: hex("#ffae78"), cloud: hex("#ffd3ae"), cloudShade: hex("#ad6f98"), far: hex("#4a2c55"),
    waterTop: hex("#ef976d"), waterDeep: hex("#472d68"), foam: hex("#ffe1c6"), train: hex("#f1d6bd"), roof: hex("#3a2434"),
    stripe: hex("#d9622d"), window: hex("#ffcf80"), pole: hex("#2a1a28"), lamps: 0.75, night: 0.3,
  },
  dark: {
    skyTop: hex("#060e26"), skyLow: hex("#18325f"), cloud: hex("#3c5687"), cloudShade: hex("#19294e"), far: hex("#0b1428"),
    waterTop: hex("#173264"), waterDeep: hex("#050b1d"), foam: hex("#4e6ca3"), train: hex("#6a7ca6"), roof: hex("#3b4a6e"),
    stripe: hex("#a8b9e0"), window: hex("#ffd27a"), pole: hex("#5d6f9a"), lamps: 1, night: 1,
  },
}
const palFor = (p: SkyPhase): Pal => ({ ...PAL[p], glint: ORB[p].stops[p === "dark" ? 0 : 1], glintX: ORB[p].fx })
const mixN = (a: number, b: number, p: number) => a + (b - a) * p
const mix = (a: RGB, b: RGB, p: number): RGB => [mixN(a[0], b[0], p), mixN(a[1], b[1], p), mixN(a[2], b[2], p)]
const mixPal = (a: Pal, b: Pal, p: number): Pal => {
  const out = { ...a } as Record<string, RGB | number>
  for (const k of Object.keys(a) as (keyof Pal)[]) {
    const x = a[k], y = b[k]
    out[k] = typeof x === "number" ? mixN(x, y as number, p) : mix(x, y as RGB, p)
  }
  return out as unknown as Pal
}
const rgb = ([r, g, b]: RGB, a = 1) => `rgba(${r | 0},${g | 0},${b | 0},${a})`
const hash = (n: number) => {
  const v = Math.sin(n * 127.1) * 43758.5453
  return v - Math.floor(v)
}

// ── the painting (logical css px; the context is scaled down to one pixel per cell) ──────────────

function paintScene(g: CanvasRenderingContext2D, W: number, H: number, t: number, pal: Pal) {
  const horizon = H * 0.3
  const track = H * 0.64

  // sky and clouds
  const sky = g.createLinearGradient(0, 0, 0, horizon)
  sky.addColorStop(0, rgb(pal.skyTop))
  sky.addColorStop(1, rgb(pal.skyLow))
  g.fillStyle = sky
  g.fillRect(0, 0, W, horizon + 1)
  const clouds = () => {
    for (let i = 0; i < 5; i++) {
      const span = W + 400
      const cx = ((hash(i) * span + t * (5 + i * 1.5)) % span) - 200
      const cy = horizon * (0.35 + hash(i + 9) * 0.4)
      const s = 0.7 + hash(i + 3) * 0.8
      const grad = g.createLinearGradient(0, cy - 30 * s, 0, cy + 22 * s)
      grad.addColorStop(0, rgb(pal.cloud))
      grad.addColorStop(1, rgb(pal.cloudShade))
      g.fillStyle = grad
      g.beginPath()
      for (const [dx, dy, r] of [[-46, 6, 22], [-18, -10, 30], [16, -16, 34], [48, -2, 26], [74, 8, 18], [0, 10, 26]])
        g.moveTo(cx + dx * s + r * s, cy + dy * s), g.arc(cx + dx * s, cy + dy * s, r * s, 0, Math.PI * 2)
      g.fill()
    }
  }
  // stars after dark, twinkling at their own pace
  if (pal.night > 0.4) {
    for (let i = 0; i < 60; i++) {
      const tw = 0.5 + 0.5 * Math.sin(t * (1 + hash(i + 300) * 2) + i)
      g.fillStyle = `rgba(255,255,255,${(pal.night * (0.35 + 0.65 * tw)).toFixed(3)})`
      g.fillRect(hash(i + 100) * W, hash(i + 200) * horizon * 0.85, 6, 9) // one cell each, like the header's stars
    }
  }
  clouds()

  // distant islands with a few trees and a house
  const islands = () => {
    g.fillStyle = rgb(pal.far)
    for (const [x0, x1, h] of [[0.06, 0.3, 26], [0.62, 0.95, 34]] as const) {
      const a = x0 * W, b = x1 * W
      g.beginPath()
      g.moveTo(a, horizon + 1)
      g.bezierCurveTo(a + (b - a) * 0.2, horizon - h, a + (b - a) * 0.7, horizon - h * 1.1, b, horizon + 1)
      g.fill()
      for (let k = 0; k < 6; k++) {
        const tx = a + (b - a) * (0.25 + k * 0.09)
        const th = h * (0.6 + hash(k + x0 * 10) * 0.5)
        g.beginPath()
        g.arc(tx, horizon - th, 5 + hash(k) * 4, 0, Math.PI * 2)
        g.fill()
      }
    }
    const hx = 0.78 * W, hy = horizon - 30
    g.fillRect(hx, hy, 18, 12)
    g.beginPath()
    g.moveTo(hx - 3, hy), g.lineTo(hx + 9, hy - 9), g.lineTo(hx + 21, hy), g.fill()
  }
  islands()

  // the sea
  const sea = g.createLinearGradient(0, horizon, 0, H)
  sea.addColorStop(0, rgb(pal.waterTop))
  sea.addColorStop(1, rgb(pal.waterDeep))
  g.fillStyle = sea
  g.fillRect(0, horizon, W, H - horizon)

  // sky, clouds and islands mirrored in the water
  g.save()
  g.beginPath()
  g.rect(0, horizon, W, H - horizon)
  g.clip()
  g.translate(0, horizon * 2)
  g.scale(1, -1)
  g.globalAlpha = 0.32
  clouds()
  islands()
  g.restore()

  // swell: drifting strokes of foam
  g.fillStyle = rgb(pal.foam, 0.55)
  for (let i = 0; i < 34; i++) {
    const y = horizon + 4 + hash(i + 40) * (H - horizon)
    const depth = (y - horizon) / (H - horizon)
    const len = 14 + depth * 70 * hash(i + 7)
    const x = ((hash(i) * (W + 200) + t * (6 + depth * 14)) % (W + 200)) - 100
    g.fillRect(x, y, len, 0.8 + depth)
  }

  // the light path under the sun / moon
  const gx = pal.glintX * W
  for (let y = horizon + 2; y < H; y += 3) {
    const depth = (y - horizon) / (H - horizon)
    const half = 6 + depth * 60
    const flick = 0.5 + 0.5 * Math.sin(t * 3.1 + y * 0.9)
    g.fillStyle = rgb(pal.glint, (0.35 + 0.5 * flick) * (1 - depth * 0.4))
    g.fillRect(gx - half * (0.4 + 0.6 * hash(y)), y, half * (0.8 + hash(y + 1)), 1.4)
  }

  // the line: poles, wires and the tram — and all of it again upside down in the water
  const tx = trainX(t, W, TRAIN_LEN, TRAIN_SPEED)
  const line = (reflection: boolean) => {
    // poles and sagging wires
    g.strokeStyle = rgb(pal.pole)
    g.fillStyle = rgb(pal.pole)
    g.lineWidth = 1.6
    const poles: number[] = []
    for (let x = -POLE_EVERY / 2; x < W + POLE_EVERY; x += POLE_EVERY) poles.push(x)
    for (const x of poles) {
      g.fillRect(x - 1.5, track - 96, 3, 100)
      g.fillRect(x - 13, track - 92, 26, 2.5)
      g.fillRect(x - 12, track - 96, 3, 4), g.fillRect(x + 9, track - 96, 3, 4)
    }
    g.lineWidth = 1
    for (let i = 0; i < poles.length - 1; i++)
      for (const dx of [-10, 10]) {
        g.beginPath()
        g.moveTo(poles[i] + dx, track - 94)
        g.quadraticCurveTo((poles[i] + poles[i + 1]) / 2 + dx, track - 80, poles[i + 1] + dx, track - 94)
        g.stroke()
      }
    // sunken track
    g.fillRect(0, track + 3, W, 1.5)

    // the tram: three cars, rounded roofs, a stripe, windows, doors, a pantograph on the middle car
    for (let k = 0; k < CARS; k++) {
      const x = tx + k * (CAR + 6)
      const top = track - 46
      g.fillStyle = rgb(pal.train)
      g.beginPath()
      g.roundRect(x, top, CAR, 46, [14, 14, 3, 3])
      g.fill()
      g.fillStyle = rgb(pal.roof)
      g.beginPath()
      g.roundRect(x + 4, top - 4, CAR - 8, 7, 4)
      g.fill()
      g.fillStyle = rgb(pal.stripe)
      g.fillRect(x, top + 31, CAR, 5)
      for (let w = 0; w < 6; w++) {
        const wx = x + 10 + w * 19
        const isDoor = w === 3
        g.fillStyle = rgb(isDoor ? pal.roof : pal.window, isDoor ? 1 : 0.6 + 0.4 * pal.lamps)
        g.fillRect(wx, top + 10, 12, isDoor ? 32 : 15)
      }
      if (k === 0) {
        // a lamp up front; after dusk it throws a beam across the water
        g.fillStyle = rgb(pal.window)
        g.beginPath()
        g.arc(x + CAR - 4, top + 26, 3, 0, Math.PI * 2)
        g.fill()
      }
      if (k === 1 && !reflection) {
        g.strokeStyle = rgb(pal.pole)
        g.lineWidth = 1.4
        g.beginPath()
        g.moveTo(x + CAR / 2 - 12, top - 4), g.lineTo(x + CAR / 2, top - 30), g.lineTo(x + CAR / 2 + 12, top - 4)
        g.moveTo(x + CAR / 2 - 14, top - 30), g.lineTo(x + CAR / 2 + 14, top - 30)
        g.stroke()
      }
    }
    // head of the tram is the last car (moving right)
    if (pal.lamps > 0.3 && !reflection) {
      const hx = tx + TRAIN_LEN
      const beam = g.createLinearGradient(hx, 0, hx + 220, 0)
      beam.addColorStop(0, rgb(pal.window, 0.55 * pal.lamps))
      beam.addColorStop(1, rgb(pal.window, 0))
      g.fillStyle = beam
      g.beginPath()
      g.moveTo(hx, track - 22), g.lineTo(hx + 220, track - 4), g.lineTo(hx + 220, track + 16), g.lineTo(hx, track - 16)
      g.fill()
    }
  }
  line(false)
  g.save()
  g.beginPath()
  g.rect(0, track + 4, W, H - track)
  g.clip()
  g.translate(0, (track + 4) * 2)
  g.scale(1, -1)
  g.globalAlpha = 0.42
  line(true)
  g.restore()
}

export function Sea() {
  const ref = useRef<HTMLCanvasElement>(null)
  const [phase] = useSkyPhase()
  const pal = useRef<Pal | null>(null)
  const fade = useRef<{ from: Pal; to: Pal; start: number } | null>(null)
  const dirty = useRef(true)

  useEffect(() => {
    if (!phase) return
    const to = palFor(phase)
    if (!pal.current) pal.current = to
    else fade.current = { from: pal.current, to, start: performance.now() }
    dirty.current = true
  }, [phase])

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    const scene = document.createElement("canvas")
    const g = scene.getContext("2d", { willReadFrequently: true })
    if (!canvas || !ctx || !g) return
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches
    let cols = 0, rows = 0, dpr = 1, W = 0, H = 0, CW = 5, CH = 8
    let L = new Float32Array(0)
    const ripples: Ripple[] = []
    let raf = 0, last = 0, lastTrail = 0, fps = FPS, cost = 0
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
      scene.width = cols
      scene.height = rows
      L = new Float32Array(cols * rows)
      draw(performance.now())
    }

    const draw = (now: number) => {
      if (!cols) return
      const f = fade.current
      if (f) {
        const p = easeOut(Math.min(1, (now - f.start) / 1200))
        pal.current = mixPal(f.from, f.to, p)
        if (p >= 1) fade.current = null
      }
      const P = pal.current
      if (!P) return
      const t = reduced ? 8 : (now - t0) / 1000
      while (ripples.length && t - ripples[0].born > RIPPLE_LIFETIME) ripples.shift()

      // 1. paint the scene at one pixel per cell
      // narrow screens see a zoomed-out view of the same scene instead of a tram wider than the phone
      const k = Math.min(1, Math.max(0.45, W / 1000))
      g.setTransform((cols / W) * k, 0, 0, (rows / H) * k, 0, 0)
      g.clearRect(0, 0, W / k, H / k)
      paintScene(g, W / k, H / k, t, P)
      const px = g.getImageData(0, 0, cols, rows).data
      for (let i = 0; i < cols * rows; i++) L[i] = (0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2]) / 255

      // 2. convert to ASCII the way the header sky is drawn: every cell is a tile in the image's colour,
      //    inset 1px for the grid gap, with a glyph on top in a deeper (or, on dark tiles, lighter) shade
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      ctx.font = `bold ${CH * 0.86}px ${ENGINE_FONT}`
      ctx.textBaseline = "middle"
      ctx.textAlign = "center"
      const horizonRow = Math.floor(rows * 0.3)
      for (let r = 1; r < rows - 1; r++) {
        const y = r * CH
        const under = r > horizonRow
        for (let c = 1; c < cols - 1; c++) {
          const x = c * CW
          let rip = 0
          for (const rp of ripples) rip += rippleAt(rp, x, y, t)
          // water bends what it reflects: sample sideways by the swell and by the visitor's ripples
          const shift = under ? Math.round(Math.sin(t * 1.7 + r * 0.85) * 0.9 + rip * 4) : 0
          const sc = Math.min(cols - 2, Math.max(1, c + shift))
          const i = r * cols + sc
          const lum = L[i]
          let tile: RGB = [px[i * 4], px[i * 4 + 1], px[i * 4 + 2]]
          if (rip > 0.15) tile = mix(tile, P.foam, Math.min(0.6, rip * 0.5)) // ripple crests catch the light
          ctx.fillStyle = rgb(tile)
          ctx.fillRect(x + 1, y + 1, CW - 1, CH - 1)
          const density = Math.min(1, Math.max(0, (1 - lum) * 1.1))
          const glyph = cellGlyph(density, (L[i + 1] - L[i - 1]) * 1.4, (L[i + cols] - L[i - cols]) * 1.4)
          if (glyph === " ") continue
          ctx.fillStyle = rgb(lum > 0.42 ? mix(tile, [12, 18, 34], 0.34) : mix(tile, [255, 255, 255], 0.26))
          ctx.fillText(glyph, x + CW / 2 + 0.5, y + CH / 2 + 0.5)
        }
      }
    }

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (now - last < 1000 / fps) return
      last = now
      const t1 = performance.now()
      draw(now)
      cost = cost * 0.9 + (performance.now() - t1) * 0.1
      fps = cost > SLOW_MS ? FPS / 2 : FPS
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
