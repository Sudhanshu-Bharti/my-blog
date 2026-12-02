import { Metadata } from "next"
import { Page } from "@/components/ui/page"
import { Reveal } from "@/components/ui/reveal"
import { Row, RowList } from "@/components/ui/row-list"
import { portfolioProjects } from "@/lib/projects"

export default function ProjectsPage() {
  return (
    <Page>
      <Reveal as="h1" className="page-title">projects</Reveal>
      <Reveal as="p" i={1} className="page-sub">
        {portfolioProjects.length} projects · last updated jun 2025
      </Reveal>
      <RowList>
        {portfolioProjects.map((p, i) => (
          <Row
            key={p.title}
            i={i + 2}
            href={p.href}
            title={p.title}
            year={p.period}
            desc={
              <>
                <div className="d">{p.description}</div>
                <div className="d mono" style={{ color: "var(--faint)", margin: "2px 0 6px" }}>{p.role}</div>
                <ul className="d">
                  {p.achievements.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
                <div className="mono" style={{ color: "var(--faint)", marginTop: 6 }}>{p.technologies.join(" · ")}</div>
              </>
            }
          />
        ))}
      </RowList>
    </Page>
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
