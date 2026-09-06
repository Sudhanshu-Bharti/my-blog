"use client"

import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { Reveal, RevealStagger } from "@/components/reveal"

const experiences = [
  {
    company: "Yatra.com",
    href: "https://www.yatra.com/",
    role: "Data Science Intern",
    period: "Dec 2024 – Present",
    description:
      "Working on data-oriented problems and applied workflows in a production environment.",
  },
  {
    company: "Wisematic",
    href: "https://www.wisematic.ca/",
    role: "Software Developer Intern",
    period: "Jan 2024 – Jun 2024",
    description:
      "Built and shipped practical features across the full stack with focus on reliability.",
  },
]

export function WorkExperienceSection() {
  return (
    <section className="mb-16 sm:mb-20 md:mb-24">
      <Reveal className="mb-6 sm:mb-8 md:mb-10">
        <div className="flex items-center gap-4">
          <span className="text-[var(--accent)] text-sm font-mono font-bold">003</span>
          <div className="h-px flex-1 bg-[var(--border)]" />
          <span className="text-xs font-mono text-[var(--fg-dim)] uppercase tracking-[0.15em] hidden sm:inline">
            experience
          </span>
        </div>
      </Reveal>

      <RevealStagger>
        <div className="space-y-0">
          {experiences.map((exp, i) => (
            <Link
              key={exp.company}
              href={exp.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group block py-6 sm:py-8 border-t border-[var(--border)] hover:border-[var(--border-hover)] transition-colors"
              style={{ transition: "border-color 0.2s ease" }}
            >
              <div className="grid gap-2 sm:gap-3 sm:grid-cols-[120px_minmax(0,1fr)_auto] sm:gap-4 items-start">
                <span className="text-xs font-mono text-[var(--fg-dim)] pt-1">
                  {exp.period}
                </span>
                <div>
                  <div className="flex items-center gap-2 sm:gap-3">
                    <h3 className="text-xl sm:text-2xl font-serif text-[var(--fg)] group-hover:text-[var(--accent)] transition-colors">
                      {exp.company}
                    </h3>
                    <ArrowUpRight
                      className="w-4 h-4 text-[var(--fg-ghost)] group-hover:text-[var(--accent)] transition-all"
                      style={{ transition: "color 0.2s ease, transform 0.2s ease" }}
                    />
                  </div>
                  <p className="text-[var(--fg-muted)] mt-1 text-[14px] sm:text-[15px]">
                    {exp.role}
                  </p>
                  <p className="text-[var(--fg-dim)] mt-2 sm:mt-3 text-[13px] sm:text-[14px] leading-relaxed max-w-lg">
                    {exp.description}
                  </p>
                </div>
                <span className="text-xs font-mono text-[var(--fg-ghost)] self-start hidden sm:block">
                  0{i + 1}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </RevealStagger>
    </section>
  )
}
