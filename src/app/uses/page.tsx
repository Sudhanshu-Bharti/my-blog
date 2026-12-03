import { Metadata } from "next"
import { Page } from "@/components/ui/page"
import { Reveal } from "@/components/ui/reveal"
import { Section } from "@/components/ui/section"
import { Row, RowList } from "@/components/ui/row-list"

const uses = [
  {
    category: "Workstation",
    items: [
      ["HP Victus 15", "Ryzen 5 5600H, GTX 1650, 8GB RAM and a 1TB Crucial P3 NVMe. One laptop does everything."],
    ],
  },
  {
    category: "System",
    items: [
      ["Windows 11 + WSL", "Windows day to day, with WSL for when a project wants Linux."],
      ["PowerToys", "Always on Top, Awake, Color Picker and Crop and Lock, running all the time."],
      ["Windows Terminal + PowerShell 7", "With a starship prompt and Hack Nerd Font."],
    ],
  },
  {
    category: "Editors",
    items: [
      ["Neovim", "In the terminal."],
      ["Zed", "Fast native editor."],
      ["VS Code & Cursor", "For extensions and AI-assisted work."],
      ["WebStorm", "For larger TypeScript projects."],
    ],
  },
  {
    category: "CLI & dev",
    items: [
      ["Git & GitHub CLI", "Version control and PRs from the terminal."],
      ["Node (nvm) · pnpm · Bun", "JavaScript runtimes and package managers."],
      ["Python", "3.13, with 3.9 kept around for older projects."],
      ["Docker Desktop", "Containers for databases and services."],
      ["Postman & Bruno", "Poking at APIs."],
      ["fzf · btop · scoop", "Fuzzy finding, a system monitor, and the package manager that installs the rest."],
      ["Claude Code & OpenCode", "AI coding agents in the terminal."],
    ],
  },
  {
    category: "Apps",
    items: [
      ["Zen Browser", "Main browser, with Chrome for testing."],
      ["Obsidian", "Notes."],
      ["Spotify", "Whatever is playing on the home page."],
      ["Discord", "Where collabs and chats happen."],
      ["OBS & mpv", "Recording, and playing anything."],
      ["ani-cli", "Anime from the terminal."],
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
