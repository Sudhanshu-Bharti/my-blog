import { Metadata } from "next"
import { Page } from "@/components/ui/page"
import { Reveal } from "@/components/ui/reveal"
import { Section } from "@/components/ui/section"
import { Row, RowList } from "@/components/ui/row-list"

const uses = [
  {
    category: "Workstation",
    items: [
      ["Framework Laptop 13", "AMD Ryzen 7, 32GB RAM. Repairable, fast, and runs Linux perfectly."],
      ["Keychron Q1 Pro", "Custom 75% mechanical keyboard with tactile switches for a solid typing feel."],
      ["Logitech MX Master 3S", "Because vertical scrolling is great, but horizontal scrolling is a lifesaver."],
    ],
  },
  {
    category: "System",
    items: [
      ["Arch Linux", "Rolling release. I like to control what goes into my system from the ground up."],
      ["tilewm", "My own custom tiling window manager written in C++. It handles what I need, nothing more."],
    ],
  },
  {
    category: "Editor & CLI",
    items: [
      ["Neovim", "My primary editor for everything from C++ to React. Configured with Lua and LSP."],
      ["Kitty", "GPU-accelerated terminal emulator. Fast, low latency, and highly configurable."],
      ["Tmux", "For terminal multiplexing and keeping my workspaces organized across projects."],
    ],
  },
]

export default function UsesPage() {
  return (
    <Page>
      <Reveal as="h1" className="page-title">uses</Reveal>
      <Reveal as="p" i={1} className="page-sub" style={{ maxWidth: "52ch" }}>
        A semi-comprehensive list of the tools, hardware, and software I use daily to build things. I prefer tools that get out of the way, run
        fast, and look good doing it.
      </Reveal>
      {uses.map(({ category, items }) => (
        <Section key={category} label={category.toLowerCase()}>
          <RowList>
            {items.map(([title, desc], i) => (
              <Row key={title} i={i + 1} title={title} desc={desc} />
            ))}
          </RowList>
        </Section>
      ))}
      <Reveal as="p" className="mono" style={{ color: "var(--faint)" }}>
        last updated {new Date().toLocaleString("en-us", { month: "short", year: "numeric" }).toLowerCase()}
      </Reveal>
    </Page>
  )
}

export const metadata: Metadata = {
  title: "Uses",
  description: "Hardware and software I use daily.",
  openGraph: {
    images: [
      {
        url: "https://sudhanshubharti.netlify.app/og/home?title=uses",
      },
    ],
  },
}
