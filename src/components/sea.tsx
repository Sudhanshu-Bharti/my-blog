"use client"

import { useEffect, useRef } from "react"
import { moonLit, moonPhase } from "@/lib/almanac"
import { orbCell } from "@/lib/orb"
import { Waves } from "@/lib/physics"
import type { SkyPhase } from "@/lib/sky-phase"
import { mountSky, sky as SKY_CELL, SKY_HEIGHT } from "@/vendor/ascii-sky"
import { GLYPHS, SKY_RAMP } from "@/vendor/ascii-sky/cells"
import { fitGlyphs } from "@/vendor/ascii-sky/engine"
import { cellHash, ENGINE_FONT, hex, mixRGB, ORB, orbNow, useSkyPhase, type RGB } from "./sky"

/*
 * The footer is the header's sky again, the same ascii-sky engine, seen down at the horizon, and the sea is its
 * reflection: the engine's own tiles mirrored row by row and set swaying. The sun or moon sets into it as you reach
 * the end. Drag to ripple the water, click to drop a stone; the boat sails over to see what it was.
 */

const FPS = 30
const GRAVITY = 520
const HORIZON = 0.42 // of the sea's height
const CW = SKY_CELL.cellWidth
const CH = SKY_CELL.cellHeight
// what the water adds over the mirrored sky, and the colour a ripple catches
const WATER: Record<SkyPhase, { tint: string; crest: RGB; line: RGB }> = {
  light: { tint: "rgba(10, 96, 182, 0.5)", crest: [255, 255, 255], line: [10, 96, 182] },
  sunset: { tint: "rgba(46, 18, 78, 0.52)", crest: [255, 192, 138], line: [255, 192, 138] },
  dark: { tint: "rgba(2, 6, 22, 0.5)", crest: [169, 200, 255], line: [169, 200, 255] },
}

const css = ([r, g, b]: RGB, a = 1) => `rgba(${r | 0},${g | 0},${b | 0},${a})`

// the boat, a sloop in the sky's own cells: each a coloured tile with a glyph, like the sun. Bow to the right.
// F flag, M mast, S/s mainsail (s in shade), J jib, T rail, H hull
const BOAT_ROLES = (() => {
  const rows: string[][] = Array.from({ length: 15 }, () => Array(22).fill("."))
  const set = (x: number, y: number, r: string) => (rows[y][x] = r)
  set(11, 0, "F"), set(12, 0, "F"), set(11, 1, "F")
  for (let y = 1; y <= 11; y++) set(10, y, "M")
  for (let y = 2; y <= 11; y++) {
    const main = Math.round(9 * Math.sin((((y - 2) / 9) * Math.PI) / 2))
    for (let k = 1; k <= main; k++) set(10 - k, y, k > main - 2 && main > 2 ? "s" : "S")
    const jib = Math.round((7 * (y - 3)) / 8)
    for (let k = 0; k < jib; k++) set(12 + k, y, "J")
  }
  for (let x = 1; x <= 20; x++) set(x, 12, "T")
  for (let x = 2; x <= 20; x++) set(x, 13, "H")
  for (let x = 4; x <= 17; x++) set(x, 14, "H")
  return rows.map((r) => r.join(""))
})()
// a glyph for each cell: edges get the ASCII strokes, the cloth the sky's dense ramp
const boatGlyph = (line: string, x: number, role: string) => {
  const edge = line[x - 1] !== role, end = line[x + 1] !== role
  if (role === "M") return "|"
  if (role === "F") return ">"
  if (role === "T") return "="
  if (role === "H") return edge ? "\\" : end ? "/" : "#"
  if (role === "J") return end ? "\\" : "%"
  return edge ? "/" : "@"
}
const BOAT = BOAT_ROLES.flatMap((line, y) =>
  [...line].flatMap((role, x) => (role === "." ? [] : [{ x, y, role, glyph: boatGlyph(line, x, role) }])),
)
const PAINT: Record<SkyPhase, Record<string, string>> = {
  light: { F: "#e5484d", M: "#6b5442", S: "#ffffff", s: "#dbe9f3", J: "#ffd166", T: "#fff3d6", H: "#e5484d" },
  sunset: { F: "#ff9d5c", M: "#2a1630", S: "#fff0df", s: "#f3c4a4", J: "#ffb47a", T: "#ffd9b0", H: "#3a1f45" },
  dark: { F: "#ffd88a", M: "#8c9cc2", S: "#e4ebf8", s: "#a9b8da", J: "#9fb6e2", T: "#c9d6f0", H: "#3a4f80" },
}
const INK = Object.fromEntries(
  Object.entries(PAINT).map(([p, roles]) => [p, Object.fromEntries(Object.entries(roles).map(([k, v]) => [k, css(mixRGB(hex(v), [20, 14, 30], 0.35))]))]),
) as Record<SkyPhase, Record<string, string>>

type Drop = { x: number; y: number; vx: number; vy: number; floor: number }

export function Sea() {
  const ref = useRef<HTMLCanvasElement>(null)
  const skyRef = useRef<HTMLCanvasElement>(null)
  const [phase] = useSkyPhase()
  const phaseRef = useRef<SkyPhase>("light")
  const setTheme = useRef<(p: SkyPhase) => void>(() => {})
  const repaint = useRef<() => void>(() => {})
  useEffect(() => {
    if (!phase) return
    phaseRef.current = phase
    setTheme.current(phase)
    repaint.current()
  }, [phase])

  useEffect(() => {
    const canvas = ref.current
    const skyCanvas = skyRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !skyCanvas || !ctx) return
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches
    const sky = mountSky(skyCanvas, { theme: phaseRef.current, assets: "/ascii-sky/", faintFrom: 0 })
    setTheme.current = (p) => sky.setTheme(p)
    sky.ready.then(() => repaint.current(), () => undefined)
    // the sun or moon is drawn on its own layer, so the water can reflect it along with the sky
    const orb = document.createElement("canvas")
    const og = orb.getContext("2d")!
    const age = Math.min(0.86, Math.max(0.14, moonPhase()))
    og.font = `bold 100px ${ENGINE_FONT}`
    const ink = GLYPHS.map((g) => og.measureText(g)).reduce(
      (k, m) => ({
        up: Math.max(k.up, m.actualBoundingBoxAscent),
        down: Math.max(k.down, m.actualBoundingBoxDescent),
        left: Math.max(k.left, m.actualBoundingBoxLeft),
        right: Math.max(k.right, m.actualBoundingBoxRight),
      }),
      { up: 0, down: 0, left: 0, right: 0 },
    )
    const fit = fitGlyphs(ink, CW, CH)
    let W = 0, H = 0, HZ = 0, dpr = 1, x0 = 0, cols = 0, rows = 0
    let waves = new Waves(1, 1)
    const spray: Drop[] = []
    const boat = { x: NaN, vx: 0, to: 0, hurry: false, wake: 0 }
    let raf = 0, last = 0, lastT = 0, idle = 0
    let pointer: { x: number; y: number; t: number } | null = null

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      if (rect.width < 1) return
      W = rect.width
      H = rect.height
      HZ = Math.round((H * HORIZON) / CH) * CH // on a row line of the sky above it
      dpr = Math.min(devicePixelRatio || 1, 2)
      x0 = W / 2 - Math.floor(W / 2 / CW) * CW // the engine's first column
      cols = Math.ceil(W / CW)
      rows = Math.ceil((H - HZ) / CH)
      canvas.width = orb.width = Math.round(W * dpr)
      canvas.height = orb.height = Math.round(H * dpr)
      waves = new Waves(cols, rows, 0.975)
      if (!(boat.x < W)) { // first run, or the window shrank past it
        boat.x = W * 0.3
        boat.to = W * 0.8
      }
      draw(performance.now())
    }

    const step = (dt: number, t: number) => {
      idle += dt
      if (idle > 1.4) {
        idle = 0
        waves.drop(Math.random() * cols, 3 + Math.random() * (rows - 6), 0.35) // a fish, perhaps
      }
      for (let i = spray.length - 1; i >= 0; i--) {
        const d = spray[i]
        d.vy += GRAVITY * dt
        d.x += d.vx * dt
        d.y += d.vy * dt
        if (d.vy > 0 && d.y >= d.floor) {
          waves.drop((d.x - x0) / CW, (d.y - HZ) / CH, 0.4)
          spray.splice(i, 1)
        }
      }
      waves.step()

      const away = boat.to - boat.x
      const cruise = Math.sign(away) * Math.min(boat.hurry ? 70 : 12, Math.abs(away))
      boat.vx += (cruise - boat.vx) * Math.min(1, dt * 1.2)
      boat.x += boat.vx * dt
      if (Math.abs(away) < 8) {
        boat.hurry = false
        boat.to = boat.x > W / 2 ? W * 0.15 : W * 0.85
      }
      boat.wake += Math.abs(boat.vx) * dt
      if (boat.wake > 14) {
        boat.wake = 0
        waves.drop((boat.x - Math.sign(boat.vx) * 40 - x0) / CW, (boatY(t) - HZ) / CH, Math.min(0.5, 0.12 + Math.abs(boat.vx) / 160))
      }
    }

    const boatY = (t: number) => HZ + (H - HZ) * 0.34 + Math.sin(t * 1.1) * 2.5

    /** The sun or moon on the engine's grid, in the engine's look (as in sky.tsx), cut off at the horizon. */
    const drawOrb = (p: SkyPhase) => {
      const { stops, moon, r: skyR } = ORB[p]
      const r = Math.min(skyR * 1.2, W * 0.14)
      // the sun goes down as the page ends: clear of the water at first sight, half under at the very bottom
      const below = document.documentElement.scrollHeight - innerHeight - scrollY
      const ox = Math.min(0.8, Math.max(0.2, orbNow.fx)) * W
      const oy = HZ - r * (0.1 + 0.75 * Math.min(1, Math.max(0, below / 420)))
      og.setTransform(dpr, 0, 0, dpr, 0, 0)
      og.clearRect(0, 0, W, H)
      og.font = `bold ${fit.size}px ${ENGINE_FONT}`
      og.textBaseline = "alphabetic"
      for (let k = 1; k * CH <= r * 2 + CH; k++) {
        const top = HZ - k * CH
        for (let c = Math.floor((ox - 2 * r - x0) / CW); c * CW + x0 < ox + 2 * r; c++) {
          const left = x0 + c * CW
          const u = (left + CW / 2 - ox) / r, w = (top + CH / 2 - oy) / r
          const d = Math.hypot(u, w)
          const hit = orbCell(d, cellHash(c, k), SKY_RAMP)
          if (!hit) continue
          if (hit.tone === 2) {
            og.fillStyle = css(stops[0], (0.55 - 0.35 * moon) * (2 - d))
            og.fillRect(left + 1, top + 1, CW - 1, CH - 1)
            continue
          }
          if (moon && !moonLit(u, w, age)) continue // past tonight's terminator the sky shows through
          og.fillStyle = css(hit.tone === 0 ? stops[0] : mixRGB(stops[0], stops[1], hit.mix))
          og.fillRect(left + 1, top + 1, CW - 1, CH - 1)
          og.fillStyle = css(mixRGB(stops[2], [40, 20, 0], 0.18 + 0.12 * hit.mix))
          og.fillText(hit.glyph, left + fit.x, top + fit.y)
        }
      }
    }

    const draw = (now: number) => {
      if (!cols) return
      const t = reduced ? 4 : now / 1000
      const dt = Math.min(0.1, lastT ? t - lastT : 1 / FPS)
      lastT = t
      if (!reduced) step(dt, t)
      const p = phaseRef.current
      const water = WATER[p]
      drawOrb(p)

      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(orb, 0, 0)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.imageSmoothingEnabled = false
      // the reflection: each row of water mirrors a sky row, foreshortened (one in three is skipped) and shifted
      // whole cells so the grid holds, swaying more the nearer it is
      const ks = skyCanvas.height / SKY_HEIGHT // engine pixels per css px
      const ko = orb.height / H
      for (let k = 0; k < rows; k++) {
        const dx = Math.round(Math.sin(k * 1.9 + t * 1.2) * (0.3 + k * 0.09)) * CW
        const src = Math.floor(k * 1.5) + 1
        const sy = SKY_HEIGHT - src * CH
        const y = HZ + k * CH
        if (sy >= 0) ctx.drawImage(skyCanvas, 0, sy * ks, skyCanvas.width, CH * ks, dx, y, W, CH)
        const oy = HZ - src * CH
        if (oy >= 0) ctx.drawImage(orb, 0, oy * ko, orb.width, CH * ko, dx, y, W, CH)
      }
      ctx.globalCompositeOperation = "source-atop" // tint only where there is reflection, keeping the cell gaps
      ctx.fillStyle = water.tint
      ctx.fillRect(0, HZ, W, H - HZ)
      ctx.globalCompositeOperation = "source-over"
      // the waterline: one bright row of cells where the sea meets the sky
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = css(water.line, 0.3 + 0.2 * Math.max(0, Math.sin(c * 0.37 + t * 0.6)))
        ctx.fillRect(x0 + c * CW + 1, HZ + 1, CW - 1, CH - 1)
      }

      // ripples catch the light
      for (let k = 0; k < rows; k++)
        for (let c = 0; c < cols; c++) {
          const ripple = waves.at(c, k - 1) - waves.at(c, k + 1) + (waves.at(c - 1, k) - waves.at(c + 1, k)) * 0.6
          if (Math.abs(ripple) < 0.08) continue
          ctx.fillStyle = ripple > 0 ? css(water.crest, Math.min(0.7, ripple * 1.5)) : css([0, 0, 0], Math.min(0.25, -ripple * 0.6))
          ctx.fillRect(x0 + c * CW + 1, HZ + k * CH + 1, CW - 1, CH - 1)
        }

      // the boat, and its reflection below it
      const size = W < 640 ? 0.7 : 1
      const by = boatY(t)
      const face = boat.vx < 0 || (boat.vx === 0 && boat.to < boat.x) ? -1 : 1
      const hull = (flip: number) => {
        ctx.save()
        ctx.translate(boat.x, by)
        ctx.scale(face * size, flip * size)
        ctx.rotate(Math.sin(t * 0.9) * 0.025 * flip - Math.min(0.08, Math.abs(boat.vx) / 700))
        ctx.font = `bold ${fit.size}px ${ENGINE_FONT}`
        ctx.textBaseline = "alphabetic"
        for (const { x, y, role, glyph } of BOAT) {
          const left = (x - 11) * CW + (flip < 0 ? Math.round(Math.sin(t * 2 + y)) * 2 : 0)
          const top = (y - 14.5) * CH
          ctx.fillStyle = PAINT[p][role]
          ctx.fillRect(left + 1, top + 1, CW - 1, CH - 1)
          ctx.fillStyle = INK[p][role]
          ctx.fillText(glyph, left + fit.x, top + fit.y)
        }
        if (p === "dark" && flip > 0) {
          ctx.fillStyle = PAINT.dark.F // a lantern at the stern
          ctx.fillRect(-10 * CW + 2, -2.5 * CH + 3, CW - 3, CH - 5)
          ctx.globalAlpha = 0.2
          ctx.fillRect(-11 * CW, -3.5 * CH, CW * 3, CH * 3)
        }
        ctx.restore()
      }
      ctx.globalAlpha = 0.28
      hull(-1)
      ctx.globalAlpha = 1
      hull(1)

      ctx.fillStyle = css(water.crest)
      for (const d of spray) ctx.fillRect(d.x, d.y, 3, 3)
    }
    // reduced motion draws once; the engine paints the new sky as the theme changes, so look a beat later
    repaint.current = () => reduced && requestAnimationFrame(() => draw(performance.now()))

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (now - last < 1000 / FPS - 2) return
      last = now
      draw(now)
    }
    const at = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      return { x: e.clientX - rect.left, y: e.clientY - rect.top, t: performance.now() }
    }
    const onMove = (e: PointerEvent) => {
      const p = at(e)
      if (pointer && p.y > HZ) {
        const speed = Math.hypot(p.x - pointer.x, p.y - pointer.y) / Math.max(1, p.t - pointer.t)
        waves.drop((p.x - x0) / CW, (p.y - HZ) / CH, Math.min(0.7, speed * 0.4))
      }
      pointer = p
    }
    const onDown = (e: PointerEvent) => {
      const p = at(e)
      if (p.y < HZ || reduced) return
      boat.to = p.x
      boat.hurry = true
      waves.drop((p.x - x0) / CW, (p.y - HZ) / CH, 2.4, 2)
      for (let i = 0; i < 16; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.6
        const v = 110 + Math.random() * 160
        spray.push({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, floor: p.y + (Math.random() - 0.3) * 18 })
      }
    }
    const onLeave = () => (pointer = null)

    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf)
      if (e.isIntersecting && !reduced) raf = requestAnimationFrame(loop)
    })
    const ro = new ResizeObserver(resize)
    io.observe(canvas)
    ro.observe(canvas)
    canvas.addEventListener("pointermove", onMove)
    canvas.addEventListener("pointerdown", onDown)
    canvas.addEventListener("pointerleave", onLeave)
    return () => {
      cancelAnimationFrame(raf)
      sky.stop()
      io.disconnect()
      ro.disconnect()
      canvas.removeEventListener("pointermove", onMove)
      canvas.removeEventListener("pointerdown", onDown)
      canvas.removeEventListener("pointerleave", onLeave)
    }
  }, [])

  return (
    <div className="sea" aria-hidden="true" style={{ "--horizon": `${HORIZON * 100}%` } as React.CSSProperties}>
      <div className="sea-sky">
        <canvas ref={skyRef} />
      </div>
      <canvas ref={ref} className="sea-water" />
    </div>
  )
}
