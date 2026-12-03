"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect } from "react"
import { useCommandPalette } from "./command-palette"
import { useSkyPhase } from "./sky"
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
  const [, cycleSky] = useSkyPhase()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (e.metaKey || e.ctrlKey || e.altKey || t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName)) return
      if (e.key.toLowerCase() === "t") return cycleSky()
      const link = links.find((l) => l.key === e.key.toLowerCase())
      if (link) router.push(link.href)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [router, cycleSky])

  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href))

  return (
    <nav className="nav mono">
      <div className="nav-links">
        {links.filter((l) => !l.hidden).map((l) => (
          <Link key={l.href} href={l.href} className="ul" aria-current={active(l.href) ? "page" : undefined}>
            <Scramble text={l.label} />
          </Link>
        ))}
      </div>
      <kbd role="button" tabIndex={0} aria-label="Open command palette" onClick={() => setIsOpen(true)} onKeyDown={(e) => e.key === "Enter" && setIsOpen(true)}>
        ⌘K
      </kbd>
    </nav>
  )
}
