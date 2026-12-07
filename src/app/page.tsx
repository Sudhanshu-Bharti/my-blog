import { Header } from "@/components/header"
import { AboutMe } from "@/components/about-me"
import { WorkExperienceSection } from "@/components/work-experience-section"
import { BlogSection } from "@/components/blog-section"
import { SelectedWorkSection } from "@/components/selected-work-section"
import { Descent } from "@/components/descent"
import { Page } from "@/components/ui/page"
import { portfolioProjects } from "@/lib/projects"

const featuredProjects = portfolioProjects.filter((project) => project.featured)

export default function HomePage() {
  return (
    <Page home>
      <Header />
      <SelectedWorkSection projects={featuredProjects} />
      <WorkExperienceSection />
      <BlogSection />
      <AboutMe />
      <Descent />
    </Page>
  )
}
