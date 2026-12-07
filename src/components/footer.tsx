"use client"

import { Sea } from "./sea"
import { Keyboard } from "./keyboard"
import { StatusLine } from "./status-line"

const links = [
  { title: "email", href: "mailto:sudhanshubharti.dev@gmail.com" },
  { title: "x", href: "https://x.com/alchemist6u" },
  { title: "github", href: "https://github.com/sudhanshu-bharti" },
  { title: "linkedin", href: "https://www.linkedin.com/in/sudhanshu-bharti-877889261" },
]

export function Footer() {
  const toTop = () =>
    scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })

  return (
    <footer className="footer" id="sea">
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
      <Keyboard />
      <StatusLine />
      <p className="copyright mono">© {new Date().getFullYear()} sudhanshu bharti</p>
    </footer>
  )
}
