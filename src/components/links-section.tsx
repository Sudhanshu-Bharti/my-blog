import { Section } from "./ui/section"
import { Reveal } from "./ui/reveal"

const links = [
  { title: "email", href: "mailto:sudhanshubharti.dev@gmail.com" },
  { title: "x", href: "https://x.com/alchemist6u" },
  { title: "github", href: "https://github.com/sudhanshu-bharti" },
  {
    title: "linkedin",
    href: "https://www.linkedin.com/in/sudhanshu-bharti-877889261",
  },
]

export function LinksSection() {
  return (
    <Section label="connect" className="links-section">
      <Reveal i={1} className="meta" style={{ paddingTop: 9, gap: "6px 18px" }}>
        {links.map((link) => (
          <a key={link.title} className="ul" href={link.href} target="_blank" rel="noopener noreferrer">
            {link.title}
          </a>
        ))}
      </Reveal>
    </Section>
  )
}
