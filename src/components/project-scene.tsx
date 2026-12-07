"use client"

import { useState } from "react"

// ── tilewm: click a window and it splits, the thing a tiling window manager does ──
type Pane = { id: number; x: number; y: number; w: number; h: number }
const START: Pane[] = [
  { id: 0, x: 0, y: 0, w: 58, h: 100 },
  { id: 1, x: 58, y: 0, w: 42, h: 50 },
  { id: 2, x: 58, y: 50, w: 42, h: 50 },
]
const APPS = [
  "nvim layout.cpp\n\nvoid tile(Node* n, RECT r) {\n  if (n->leaf()) {\n    place(n->hwnd, r);\n    return;\n  }\n  auto [a, b] = cut(r);\n  tile(n->left, a);\n  tile(n->right, b);\n}",
  "pwsh\n\n> cmake --build .\n> ./tilewm.exe",
  "btop\n\ncpu  ||||||....\nmem  ||||......",
  "git log",
  "lldb",
  "fzf",
  "mpv",
  "starship",
]

function Tiles() {
  const [panes, setPanes] = useState(START)

  const split = (id: number) =>
    setPanes((ps) => {
      const p = ps.find((q) => q.id === id)
      if (!p || ps.length === APPS.length) return START
      // the scene is 16:10, so compare real lengths before choosing which side to cut
      const half = p.w * 1.6 >= p.h ? { w: p.w / 2, h: p.h } : { w: p.w, h: p.h / 2 }
      const fresh = { id: ps.length, ...half, x: p.x + (p.w - half.w), y: p.y + (p.h - half.h) }
      return [...ps.map((q) => (q.id === id ? { ...q, ...half } : q)), fresh]
    })

  return (
    <div className="tiles mono" role="group" aria-label="Tiling demo: pick a window to split it">
      {panes.map((p) => (
        <button
          key={p.id}
          type="button"
          aria-label={`Split ${APPS[p.id].split("\n")[0]}`}
          onClick={() => split(p.id)}
          // clip-path, not width and height, so the retile glides without layout
          style={{ clipPath: `inset(calc(${p.y}% + 3px) calc(${100 - p.x - p.w}% + 3px) calc(${100 - p.y - p.h}% + 3px) calc(${p.x}% + 3px) round 6px)` }}
        >
          <span style={{ left: `${p.x}%`, top: `${p.y}%` }}>{APPS[p.id]}</span>
        </button>
      ))}
    </div>
  )
}

// ── PandaView: a schema; point at a table and its relations light up ──
const TABLES = [
  { name: "users", x: 16, y: 22, cols: ["id", "handle", "email"] },
  { name: "posts", x: 121, y: 70, cols: ["id", "user_id", "title", "body"] },
  { name: "comments", x: 226, y: 22, cols: ["id", "post_id", "user_id"] },
]
// [from, to, path] between the column rows above
const RELATIONS: [string, string, string][] = [
  ["posts", "users", "M121 117 H114 Q108 117 108 111 V59 Q108 53 102 53 H94"],
  ["comments", "posts", "M226 69 H219 Q213 69 213 75 V95 Q213 101 207 101 H199"],
  ["comments", "users", "M265 22 V16 Q265 10 259 10 H61 Q55 10 55 16 V22"],
]

function Schema() {
  const [at, setAt] = useState<string | null>(null)
  return (
    <svg className="schema" viewBox="8 -12 304 190" aria-hidden="true">
      {RELATIONS.map(([a, b, d]) => (
        <path key={d} d={d} data-on={at === a || at === b || undefined} />
      ))}
      {TABLES.map((t) => (
        <g key={t.name} transform={`translate(${t.x} ${t.y})`} data-on={at === t.name || undefined} onPointerEnter={() => setAt(t.name)} onPointerLeave={() => setAt(null)}>
          <rect width="78" height={26 + t.cols.length * 16} rx="5" />
          <text x="8" y="15" className="th">{t.name}</text>
          {t.cols.map((c, i) => (
            <text key={c} x="8" y={34 + i * 16}>{c}</text>
          ))}
        </g>
      ))}
    </svg>
  )
}

// ── Nuevette: a learning path as a constellation; point at a star to trace the way there ──
const STARS: [number, number, string][] = [
  [34, 152, "basics"],
  [92, 104, "syntax"],
  [150, 130, "practice"],
  [204, 66, "projects"],
  [276, 46, "goal"],
]

function LearningPath() {
  const [to, setTo] = useState(2)
  return (
    <svg className="path" viewBox="0 0 320 200" aria-hidden="true">
      {STARS.slice(1).map(([x, y], i) => (
        <line key={x} x1={STARS[i][0]} y1={STARS[i][1]} x2={x} y2={y} data-on={i < to || undefined} />
      ))}
      {STARS.map(([x, y, label], i) => (
        <g key={label} transform={`translate(${x} ${y})`} data-on={i <= to || undefined} onPointerEnter={() => setTo(i)}>
          <circle r="22" fill="transparent" />
          <path d="M0-7 1.6-1.6 7 0 1.6 1.6 0 7-1.6 1.6-7 0-1.6-1.6Z" />
          <text y="24" textAnchor="middle">{label}</text>
        </g>
      ))}
    </svg>
  )
}

// ── ani-tv: the app's own screens; click to flip to the next one ──
const SCREENS = ["home", "details", "search"]

function AniTv() {
  const [at, setAt] = useState(0)
  return (
    <button type="button" className="screens" aria-label={`ani-tv, ${SCREENS[at]} screen. Show the next screen`} onClick={() => setAt((at + 1) % SCREENS.length)}>
      {SCREENS.map((s, i) => (
        // eslint-disable-next-line @next/next/no-img-element -- static export
        <img key={s} src={`/projects/ani-tv-${s}.webp`} alt="" width={1100} height={688} loading="lazy" data-on={i === at || undefined} />
      ))}
    </button>
  )
}

const SCENES: Record<string, () => React.ReactNode> = { "ani-tv": AniTv, PandaView: Schema, tilewm: Tiles, Nuevette: LearningPath }

/** A small working picture of what each project does. */
export function ProjectScene({ title }: { title: string }) {
  const Scene = SCENES[title]
  return Scene ? (
    <div className="scene">
      <Scene />
    </div>
  ) : null
}
