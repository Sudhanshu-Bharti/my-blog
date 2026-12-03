import { Section } from "./ui/section"
import { Row, RowList } from "./ui/row-list"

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
    <Section label="experience">
      <RowList>
        {experiences.map((exp, i) => (
          <Row
            key={exp.company}
            i={i + 1}
            href={exp.href}
            title={exp.company}
            year={exp.period}
            desc={
              <>
                <div className="d">{exp.role}</div>
                <div className="d" style={{ color: "var(--faint)" }}>{exp.description}</div>
              </>
            }
          />
        ))}
      </RowList>
    </Section>
  )
}
