"use client"

import { Command } from "lucide-react"
import { useCommandPalette } from "./command-palette"

export function CommandPaletteButton() {
  const { setIsOpen } = useCommandPalette()

  return (
    <button
      onClick={() => setIsOpen(true)}
      className="flex items-center gap-2 px-3 py-2 text-[var(--fg-muted)] hover:text-[var(--fg)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] border border-[var(--border)] transition-all duration-200 focus:outline-none focus:ring-1 focus:ring-[var(--accent)] active:bg-[var(--bg-elevated)] cursor-pointer"
      aria-label="Open command palette"
    >
      <Command className="w-4 h-4 flex-shrink-0" />
      <span className="text-sm">Command</span>
      <div className="hidden sm:flex items-center ml-2 border-l border-[var(--border)] pl-2">
        <kbd
          className="px-1.5 py-0.5 text-xs bg-[var(--surface)] border border-[var(--border)] rounded-sm text-[var(--fg-dim)]"
        >
          ⌘
        </kbd>
        <kbd
          className="px-1.5 py-0.5 ml-1 text-xs bg-[var(--surface)] border border-[var(--border)] rounded-sm text-[var(--fg-dim)]"
        >
          K
        </kbd>
      </div>
    </button>
  )
}
