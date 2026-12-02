import { Header } from "@/components/header"
import { Page } from "@/components/ui/page"
import { AboutMe } from "@/components/about-me"
import { WorkExperienceSection } from "@/components/work-experience-section"
import { BlogSection } from "@/components/blog-section"
import { LinksSection } from "@/components/links-section"
import { SectionScrollHandler } from "@/components/section-scroll-handler"
import { SelectedWorkSection } from "@/components/selected-work-section"
import { portfolioProjects } from "@/lib/projects"

const featuredProjects = portfolioProjects.filter((project) => project.featured)

export default function HomePage() {
  return (
    <Page home>
      <SectionScrollHandler />
      <Header />
      <SelectedWorkSection projects={featuredProjects} />
      <WorkExperienceSection />
      <AboutMe />
      <BlogSection />
      <LinksSection />
    </Page>
  )
}
