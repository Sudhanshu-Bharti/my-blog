import type { PortfolioProject } from "@/lib/projects"
import { Section } from "./ui/section"
import { Row, RowList } from "./ui/row-list"

export function SelectedWorkSection({ projects }: { projects: PortfolioProject[] }) {
  return (
    <Section label="work">
      <RowList>
        {projects.map((project, i) => (
          <Row
            key={project.title}
            i={i + 1}
            href={project.href}
            title={project.title}
            year={project.period}
            desc={
              <>
                <div className="d">{project.description}</div>
                <div className="d" style={{ color: "var(--faint)" }}>{project.achievements[0]}</div>
              </>
            }
          />
        ))}
      </RowList>
    </Section>
  )
}
