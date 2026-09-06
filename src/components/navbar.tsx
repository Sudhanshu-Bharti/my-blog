"use client"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { CommandPaletteButton } from "./command-palette-button"
import { ThemeToggle } from "./theme-toggle"

const navLinks = [
  { href: "/", keylabel: "h", label: "home" },
  { href: "/blog", keylabel: "b", label: "blog" },
  { href: "/projects", keylabel: "p", label: "projects" },
  { href: "/uses", keylabel: "u", label: "uses" },
]

export function Navbar() {
  const router = useRouter()

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA" ||
        event.target instanceof HTMLInputElement
      ) {
        return
      }
      switch (event.key.toLowerCase()) {
        case "h":
          router.push("/")
          break
        case "b":
          router.push("/blog")
          break
        case "p":
          router.push("/projects")
          break
        case "u":
          router.push("/uses")
          break
      }
    }

    window.addEventListener("keydown", handleKeyPress)
    return () => window.removeEventListener("keydown", handleKeyPress)
  }, [router])

  return (
    <nav className="flex items-center justify-between mb-8 sm:mb-12">
      <div className="flex items-center gap-6 sm:gap-8">
        <span
          className="text-[var(--accent)] text-xs font-mono tracking-widest font-bold"
          style={{ textShadow: "0 0 12px var(--accent-glow)" }}
        >
          SB
        </span>
        <div className="hidden sm:flex items-center gap-5 sm:gap-6 text-xs font-mono text-[var(--fg-dim)]">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="hover:text-[var(--fg)] transition-colors"
            >
              <span className="text-[var(--fg-ghost)] mr-1.5">[{link.keylabel}]</span>
              {link.label}
            </Link>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-3 sm:gap-4">
        <ThemeToggle />
        <CommandPaletteButton />
      </div>
    </nav>
  )
}
