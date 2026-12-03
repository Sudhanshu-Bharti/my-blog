
export type SkillCategory = {
  name: string
  skills: string[]
}

export const skillCategories: SkillCategory[] = [
    {
      name: "Frontend",
      skills: [
        "React",
        "Nextjs",
        "TailwindCSS",
        "FramerMotion",
        "Redux",
        "Zustand",
        "Shadcn UI",
      ].filter(Boolean), 
    },
    {
      name: "Backend",
      skills: [
        "Nodejs",
        "Express",
        "TypeScript",
        "mysql",
        "PostgreSQL",
        "MongoDB",
        "Prisma",
        "Drizzle ORM",
        "Redis",
      ].filter(Boolean),
    },
    {
      name: "Database",
      skills: [
        "PostgreSQL",
        "MySQL",
        "MongoDB",
        "Prisma",
        "Drizzle ORM",
        "Redis",
      ].filter(Boolean),
    },
    {
      name: "Design",
      skills: ["Figma", "UI/UX"].filter(Boolean),
    },
    {
      name: "Languages",
      skills: [
        "JavaScript",
        "TypeScript",
        "Python",
        "C",
        "Cplusplus",
        "mysql",
        "Java",
      ].filter(Boolean),
    },
  ]