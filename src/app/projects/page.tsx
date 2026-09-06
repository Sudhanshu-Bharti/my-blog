import { ScrambleText } from "@/components/scramble-text"
import { ProjectCard } from "@/components/project-card"
import { portfolioProjects } from "@/lib/projects"
import { Metadata } from "next"

export default function ProjectsPage() {
  return (
    <main className="animate-fade-in-up">
      <div className="mb-16">
        <div className="flex items-center gap-4 mb-6">
          <span className="text-accent text-sm font-mono">001</span>
          <div className="h-px flex-1 bg-[var(--border)]" />
          <span className="text-xs font-mono text-[var(--fg-dim)] uppercase tracking-[0.15em]">
            projects
          </span>
        </div>
        <h1 className="text-[8vw] sm:text-[7rem] md:text-[8rem] leading-[0.88] font-serif text-[var(--fg)]">
          <span className="inline-block">
            <ScrambleText text="projects" />
          </span>
        </h1>
      </div>

      <div className="space-y-0 border-t border-[var(--border)]">
        {portfolioProjects.map((project) => (
          <div key={project.title} className="border-b border-[var(--border)]">
            <ProjectCard {...project} />
          </div>
        ))}
      </div>

      <p className="mt-8 sm:mt-10 text-[var(--fg-dim)] text-xs font-mono">
        {portfolioProjects.length} projects · last updated jun 2025
      </p>
    </main>
  )
}

export const metadata: Metadata = {
  title: "Projects",
  description: "Some of the projects I've worked on.",
  openGraph: {
    images: [
      {
        url: "https://sudhanshubharti.netlify.app/og/home?title=projects",
      },
    ],
  },
}
