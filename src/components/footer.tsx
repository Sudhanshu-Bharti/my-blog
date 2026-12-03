"use client"

import { useEffect, useState } from "react"
import { PHASE_LABEL } from "@/lib/sky-phase"
import { useSkyPhase } from "./sky"
import { Clock } from "./ui/clock"
import { Sea } from "./sea"

const links = [
  { title: "email", href: "mailto:sudhanshubharti.dev@gmail.com" },
  { title: "x", href: "https://x.com/alchemist6u" },
  { title: "github", href: "https://github.com/sudhanshu-bharti" },
  { title: "linkedin", href: "https://www.linkedin.com/in/sudhanshu-bharti-877889261" },
]

export function Footer() {
  const [phase] = useSkyPhase()
  const [wishes, setWishes] = useState<number | null>(null)

  useEffect(() => {
    setWishes(Number(localStorage.getItem("wishes") ?? 0))
    const onWish = (e: Event) => setWishes((e as CustomEvent<number>).detail)
    addEventListener("wish", onWish)
    return () => removeEventListener("wish", onWish)
  }, [])

  const toTop = () =>
    scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })

  return (
    <footer className="footer">
      <div className="signoff">
        <div>
          <p className="sign">thanks for looking up.</p>
          <p className="sign-sub">stir the water on your way out.</p>
          <nav className="foot-links" aria-label="Elsewhere">
            {links.map((l) => (
              <a key={l.title} className="ul" href={l.href} target="_blank" rel="noopener noreferrer">
                {l.title}
              </a>
            ))}
          </nav>
        </div>
        <button type="button" className="to-top mono" onClick={toTop}>
          back to the sky <span aria-hidden="true">↑</span>
        </button>
      </div>

      <Sea />

      <div className="footbar mono">
        <span>
          © {new Date().getFullYear()} sudhanshu bharti · <Clock /> ist{phase ? ` · ${PHASE_LABEL[phase]}` : ""}
        </span>
        <span className="wishes">
          {wishes === null
            ? null
            : wishes > 0
              ? `✦ ${wishes} wish${wishes === 1 ? "" : "es"} made here`
              : phase === "dark"
                ? "✦ catch a shooting star up there"
                : "✦ come back after dark for shooting stars"}
        </span>
      </div>
    </footer>
  )
}
