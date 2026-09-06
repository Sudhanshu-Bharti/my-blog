"use client"

import Link from "next/link"
import { ArrowUpRight, EyeOff } from "lucide-react"
import { useState } from "react"
import type { PortfolioProject } from "@/lib/projects"

type ProjectCardProps = PortfolioProject & {
  nsfw?: boolean
}

export function ProjectCard({
  title,
  description,
  role,
  period,
  achievements,
  technologies,
  href,
  nsfw = false,
}: ProjectCardProps) {
  const [isBlurred, setIsBlurred] = useState(nsfw)

  return (
    <div className="group py-8 relative">
      {nsfw && (
        <div className="absolute top-0 right-0">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider bg-red-950/40 text-red-500/70 border border-red-900/30">
            <EyeOff className="w-3 h-3" />
            nsfw
          </span>
        </div>
      )}

      {isBlurred && (
        <div
          onClick={() => setIsBlurred(false)}
          className="absolute inset-0 z-10 flex cursor-pointer items-center justify-center backdrop-blur-sm"
          style={{ backgroundColor: "color-mix(in srgb, var(--bg) 96%, transparent)" }}
        >
          <div className="text-center space-y-2">
            <EyeOff className="mx-auto h-5 w-5 text-[var(--fg-ghost)]" />
            <p className="text-xs font-mono text-[var(--fg-dim)]">click to reveal</p>
          </div>
        </div>
      )}

      <Link
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="block group/link"
      >
        <div className="flex items-start justify-between gap-4 mb-3">
          <h2 className="text-2xl font-serif text-[var(--fg)] transition-colors group-hover/link:text-[var(--accent)]">
            {title}
          </h2>
          <ArrowUpRight className="mt-1.5 h-4 w-4 shrink-0 text-[var(--fg-ghost)] transition-colors group-hover/link:text-accent" />
        </div>

        <p className="mb-3 text-xs font-mono text-[var(--fg-dim)]">
          {role}
          {period && <span className="text-[var(--fg-ghost)]"> · {period}</span>}
        </p>

        <p className="mb-4 max-w-lg text-[14px] leading-relaxed text-[var(--fg-muted)]">
          {description}
        </p>

        {achievements.length > 0 && (
          <ul className="list-disc pl-4 space-y-1 mb-4">
            {achievements.map((a, i) => (
              <li key={i} className="text-[13px] text-[var(--fg-muted)]">
                {a}
              </li>
            ))}
          </ul>
        )}

        <div className="flex flex-wrap gap-2">
          {technologies.map((tech) => (
            <span
              key={tech}
              className="border border-[var(--border)] px-2 py-0.5 text-[11px] font-mono text-[var(--fg-dim)]"
            >
              {tech}
            </span>
          ))}
        </div>
      </Link>
    </div>
  )
}
