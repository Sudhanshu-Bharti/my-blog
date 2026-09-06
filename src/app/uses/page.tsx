import { ScrambleText } from "@/components/scramble-text"
import { Metadata } from "next"

export default function UsesPage() {
  return (
    <main className="animate-fade-in-up">
      <div className="mb-16">
        <div className="flex items-center gap-4 mb-6">
          <span className="text-[var(--accent)] text-sm font-mono font-bold">004</span>
          <div className="h-px flex-1 bg-[var(--border)]" />
          <span className="text-xs font-mono text-[var(--fg-dim)] uppercase tracking-[0.15em]">
            workspace
          </span>
        </div>
        <h1 className="text-[8vw] sm:text-[7rem] md:text-[8rem] leading-[0.88] font-serif text-[var(--fg)]">
          <span className="inline-block">
            <ScrambleText text="uses" />
          </span>
        </h1>
        <p className="mt-8 text-[var(--fg-muted)] max-w-2xl leading-relaxed text-[16px]">
          A semi-comprehensive list of the tools, hardware, and software I use daily to build things. 
          I prefer tools that get out of the way, run fast, and look good doing it.
        </p>
      </div>

      <div className="space-y-0 border-t border-[var(--border)]">
        
        {/* Workstation */}
        <div className="border-b border-[var(--border)] py-8 grid sm:grid-cols-[160px_1fr] gap-4 sm:gap-8">
          <h2 className="text-xs font-mono text-[var(--fg-dim)] uppercase tracking-[0.1em] pt-1">
            Workstation
          </h2>
          <div className="space-y-6">
            <div className="group">
              <h3 className="text-xl font-serif text-[var(--fg)] mb-1 group-hover:text-[var(--accent)] transition-colors">Framework Laptop 13</h3>
              <p className="text-[14px] text-[var(--fg-muted)]">AMD Ryzen 7, 32GB RAM. Repairable, fast, and runs Linux perfectly.</p>
            </div>
            <div className="group">
              <h3 className="text-xl font-serif text-[var(--fg)] mb-1 group-hover:text-[var(--accent)] transition-colors">Keychron Q1 Pro</h3>
              <p className="text-[14px] text-[var(--fg-muted)]">Custom 75% mechanical keyboard with tactile switches for a solid typing feel.</p>
            </div>
            <div className="group">
              <h3 className="text-xl font-serif text-[var(--fg)] mb-1 group-hover:text-[var(--accent)] transition-colors">Logitech MX Master 3S</h3>
              <p className="text-[14px] text-[var(--fg-muted)]">Because vertical scrolling is great, but horizontal scrolling is a lifesaver.</p>
            </div>
          </div>
        </div>

        {/* Operating System */}
        <div className="border-b border-[var(--border)] py-8 grid sm:grid-cols-[160px_1fr] gap-4 sm:gap-8">
          <h2 className="text-xs font-mono text-[var(--fg-dim)] uppercase tracking-[0.1em] pt-1">
            System
          </h2>
          <div className="space-y-6">
            <div className="group">
              <h3 className="text-xl font-serif text-[var(--fg)] mb-1 group-hover:text-[var(--accent)] transition-colors">Arch Linux</h3>
              <p className="text-[14px] text-[var(--fg-muted)]">Rolling release. I like to control what goes into my system from the ground up.</p>
            </div>
            <div className="group">
              <h3 className="text-xl font-serif text-[var(--fg)] mb-1 group-hover:text-[var(--accent)] transition-colors">tilewm</h3>
              <p className="text-[14px] text-[var(--fg-muted)]">My own custom tiling window manager written in C++. It handles what I need, nothing more.</p>
            </div>
          </div>
        </div>

        {/* Editor & Terminal */}
        <div className="border-b border-[var(--border)] py-8 grid sm:grid-cols-[160px_1fr] gap-4 sm:gap-8">
          <h2 className="text-xs font-mono text-[var(--fg-dim)] uppercase tracking-[0.1em] pt-1">
            Editor & CLI
          </h2>
          <div className="space-y-6">
            <div className="group">
              <h3 className="text-xl font-serif text-[var(--fg)] mb-1 group-hover:text-[var(--accent)] transition-colors">Neovim</h3>
              <p className="text-[14px] text-[var(--fg-muted)]">My primary editor for everything from C++ to React. Configured with Lua and LSP.</p>
            </div>
            <div className="group">
              <h3 className="text-lg font-medium text-[var(--fg)] mb-1 group-hover:text-[var(--accent)] transition-colors">Kitty</h3>
              <p className="text-[14px] text-[var(--fg-muted)]">GPU-accelerated terminal emulator. Fast, low latency, and highly configurable.</p>
            </div>
            <div className="group">
              <h3 className="text-lg font-medium text-[var(--fg)] mb-1 group-hover:text-[var(--accent)] transition-colors">Tmux</h3>
              <p className="text-[14px] text-[var(--fg-muted)]">For terminal multiplexing and keeping my workspaces organized across projects.</p>
            </div>
          </div>
        </div>

      </div>

      <p className="mt-8 sm:mt-10 text-[var(--fg-dim)] text-xs font-mono">
        last updated {new Date().toLocaleString('en-us', { month: 'short', year: 'numeric' }).toLowerCase()}
      </p>
    </main>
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
