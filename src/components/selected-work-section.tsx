import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import type { PortfolioProject } from "@/lib/projects"
import { Reveal, RevealStagger } from "@/components/reveal"

type SelectedWorkSectionProps = {
  projects: PortfolioProject[]
}

export function SelectedWorkSection({ projects }: SelectedWorkSectionProps) {
  return (
    <section className="mb-16 sm:mb-20 md:mb-24" aria-labelledby="selected-work-heading">
      <Reveal className="mb-6 sm:mb-8 md:mb-10">
        <div className="flex items-center gap-4">
          <span className="text-[var(--accent)] text-sm font-mono font-bold">002</span>
          <div className="h-px flex-1 bg-[var(--border)]" />
          <h2
            id="selected-work-heading"
            className="text-xs font-mono font-normal text-[var(--fg-dim)] uppercase tracking-[0.15em] hidden sm:block"
          >
            selected work
          </h2>
        </div>
      </Reveal>

      <RevealStagger>
        <div className="space-y-0">
          {projects.map((project, index) => (
            <Link
              key={project.title}
              href={project.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group block border-t border-[var(--border)] py-6 transition-colors hover:border-[var(--border-hover)] sm:py-8"
            >
              <div className="grid items-start gap-2 sm:grid-cols-[120px_minmax(0,1fr)_auto] sm:gap-4">
                <span className="pt-1 text-xs font-mono text-[var(--fg-dim)]">
                  {project.period}
                </span>
                <div>
                  <div className="flex items-center gap-2 sm:gap-3">
                    <h3 className="text-xl font-serif text-[var(--fg)] transition-colors group-hover:text-[var(--accent)] sm:text-2xl">
                      {project.title}
                    </h3>
                    <ArrowUpRight className="h-4 w-4 text-[var(--fg-ghost)] transition-colors group-hover:text-[var(--accent)]" />
                  </div>
                  <p className="mt-1 text-[14px] text-[var(--fg-muted)] sm:text-[15px]">
                    {project.description}
                  </p>
                  <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-[var(--fg-dim)] sm:mt-3 sm:text-[14px]">
                    {project.achievements[0]}
                  </p>
                </div>
                <span className="hidden self-start text-xs font-mono text-[var(--fg-ghost)] sm:block">
                  0{index + 1}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </RevealStagger>
    </section>
  )
}
