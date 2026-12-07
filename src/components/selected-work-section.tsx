import type { PortfolioProject } from "@/lib/projects"
import { Section } from "./ui/section"
import { ProjectList } from "./project-list"

export function SelectedWorkSection({ projects }: { projects: PortfolioProject[] }) {
  return (
    <Section label="work" wide>
      <ProjectList projects={projects} />
    </Section>
  )
}
