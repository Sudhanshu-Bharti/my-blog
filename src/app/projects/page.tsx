import { Metadata } from "next"
import { Page } from "@/components/ui/page"
import { Reveal } from "@/components/ui/reveal"
import { ProjectList } from "@/components/project-list"
import { portfolioProjects } from "@/lib/projects"

export default function ProjectsPage() {
  return (
    <Page>
      <Reveal as="h1" className="page-title">projects</Reveal>
      <Reveal as="p" i={1} className="page-sub">
        {portfolioProjects.length} projects · last updated jun 2025
      </Reveal>
      <ProjectList projects={portfolioProjects} openFirst />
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
