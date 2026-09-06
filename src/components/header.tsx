"use client"
import { ScrambleText } from "@/components/scramble-text"
import { LocalTime } from "@/components/local-time"
import Link from "next/link"

export function Header() {
  return (
    <header className="mb-16 sm:mb-20 md:mb-28 animate-fade-in-up">
      <div className="flex items-baseline gap-3 mb-4">
        <span className="text-[var(--accent)] text-sm font-mono font-bold tracking-wider">001</span>
        <span className="text-[var(--fg-dim)] text-xs font-mono uppercase tracking-[0.2em]">
          hello, i'm
        </span>
      </div>
      <h1 className="text-[11vw] sm:text-[9rem] md:text-[11rem] leading-[0.85] font-serif text-[var(--fg)] mb-6">
        <span className="inline-block">
          <ScrambleText text="sudhanshu" />
        </span>
        <br />
        <span className="inline-block text-[var(--fg-dim)]">
          <ScrambleText text="bharti" />
        </span>
      </h1>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <p className="text-[var(--fg-muted)] text-[15px] sm:text-[17px] leading-relaxed max-w-md">
          20-year-old CS undergrad building what might help, knowing it may not.
        </p>
        <div className="flex items-center gap-4 sm:gap-5 text-xs font-mono text-[var(--fg-dim)]">
          <span className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full inline-block"
              style={{ backgroundColor: "var(--accent)", boxShadow: "0 0 8px var(--accent-glow)" }}
            />
            <span className="text-[var(--fg-muted)]">gandhinagar, in</span>
            <span className="text-[var(--fg-ghost)]" aria-hidden="true">·</span>
            <LocalTime />
          </span>
          <span className="text-[var(--border)]">/</span>
          <Link
            href="https://drive.google.com/file/d/1NzGhemYC099_I0vO0z2UaeHrgjs9rXy1/view?usp=sharing"
            target="_blank"
            className="text-[var(--fg-muted)] hover:text-[var(--accent)] transition-colors"
          >
            resume
          </Link>
        </div>
      </div>
    </header>
  )
}
