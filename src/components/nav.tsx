"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect } from "react"
import { useCommandPalette } from "./command-palette"
import { useSkyPhase } from "./sky"
import { useSound } from "./use-sound"
import { Scramble } from "./ui/scramble"

const links = [
  { href: "/", key: "h", label: "home" },
  { href: "/blog", key: "b", label: "blog" },
  { href: "/projects", key: "p", label: "projects" },
  { href: "/uses", key: "u", label: "uses", hidden: true }, // reachable by key and palette, not shown in the header
]

export function Nav() {
  const router = useRouter()
  const pathname = usePathname()
  const { setIsOpen } = useCommandPalette()
  const [phase, cycleSky] = useSkyPhase()
  const [sound, toggleSound] = useSound(phase)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName)) return
      if (e.key.toLowerCase() === "t") return cycleSky()
      if (e.key.toLowerCase() === "m") return toggleSound()
      const link = links.find((l) => l.key === e.key.toLowerCase())
      if (link) router.push(link.href)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [router, cycleSky, toggleSound])

  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href))

  return (
    <nav className="nav">
      <div className="nav-links">
        {links.filter((l) => !l.hidden).map((l) => (
          <Link key={l.href} href={l.href} className="ul" aria-current={active(l.href) ? "page" : undefined}>
            <Scramble text={l.label} />
          </Link>
        ))}
      </div>
      <div className="nav-tools">
        <button type="button" className="palette-key" aria-pressed={sound} aria-label="Ambient sound" onClick={toggleSound}>
          sound
          {sound && <span className="eq" aria-hidden="true"><i /><i /><i /></span>}
        </button>
        <button type="button" className="palette-key mono" aria-label="Open command palette" onClick={() => setIsOpen(true)}>
          ⌘K
        </button>
      </div>
    </nav>
  )
}
