"use client"

import React, { useMemo } from "react"
import type { SkillCategory } from "../lib/skills"

const customIcons: Record<string, string> = {
  Zustand:
    "https://user-images.githubusercontent.com/958486/218346783-72be5ae3-b953-4dd7-b239-788a882fdad6.svg",
  "Shadcn UI":
    "https://images.seeklogo.com/logo-png/51/1/shadcn-ui-logo-png_seeklogo-519786.png",
  "Drizzle ORM":
    "https://raw.githubusercontent.com/drizzle-team/drizzle-orm/50a8b163e6209e7dbd72e370556d0a87ec01fd8f/misc/readme/logo-github-sq-dark.svg",
  Nextjs:
    "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nextjs/nextjs-original.svg",
  "Next.js":
    "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nextjs/nextjs-original.svg",
  Nodejs:
    "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nodejs/nodejs-original.svg",
  "Node.js":
    "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nodejs/nodejs-original.svg",
  TailwindCSS:
    "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/tailwindcss/tailwindcss-original.svg",
  FramerMotion:
    "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/framermotion/framermotion-original.svg",
  Cplusplus:
    "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/cplusplus/cplusplus-original.svg",
  MySQL:
    "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mysql/mysql-original.svg",
  mysql:
    "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mysql/mysql-original.svg",
  MongoDB:
    "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mongodb/mongodb-original.svg",
  PostgreSQL:
    "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/postgresql/postgresql-original.svg",
  React:
    "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg",
  TypeScript:
    "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg",
  JavaScript:
    "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg",
  Express:
    "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/express/express-original.svg",
  Prisma:
    "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/prisma/prisma-original.svg",
  Redis:
    "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/redis/redis-original.svg",
  Python:
    "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg",
  Java:
    "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/java/java-original.svg",
  Figma:
    "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/figma/figma-original.svg",
  C:
    "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/c/c-original.svg",
}

const featuredSkills = new Set([
  "React",
  "Nextjs",
  "TypeScript",
  "Nodejs",
  "PostgreSQL",
  "TailwindCSS",
  "MongoDB",
  "Prisma",
  "Next.js",
  "Node.js",
])

function getIconUrl(skill: string) {
  return (
    customIcons[skill] ??
    `https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/${skill.toLowerCase()}/${skill.toLowerCase()}-original.svg`
  )
}

export function SkillOrbit({
  categories,
}: {
  categories: SkillCategory[]
}) {
  const skills = useMemo(() => {
    const seen = new Set<string>()
    const items: Array<{
      name: string
      iconUrl: string
      featured: boolean
      category: string
    }> = []

    categories.forEach((category) => {
      category.skills.forEach((skill) => {
        if (!skill || seen.has(skill)) return
        seen.add(skill)
        items.push({
          name: skill,
          iconUrl: getIconUrl(skill),
          featured: featuredSkills.has(skill),
          category: category.name,
        })
      })
    })

    return items.sort((a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name))
  }, [categories])

  const total = skills.length
  const radius = 140
  const centerX = 170
  const centerY = 170

  return (
    <div className="relative w-full overflow-hidden">
      <svg
        viewBox={`0 0 ${centerX * 2} ${centerY * 2}`}
        className="w-full max-w-sm mx-auto"
        style={{ height: "340px" }}
      >
        {/* Center dot */}
        <circle
          cx={centerX}
          cy={centerY}
          r={3}
          fill="var(--accent)"
          opacity={0.8}
        />

        {/* Orbit rings */}
        {[0.33, 0.66, 1].map((ring, i) => (
          <circle
            key={i}
            cx={centerX}
            cy={centerY}
            r={radius * ring}
            fill="none"
            stroke="var(--border)"
            strokeWidth={1}
            strokeDasharray={i === 2 ? "4 4" : "none"}
          />
        ))}

        {/* Skills positioned radially */}
        {skills.map((skill, i) => {
          const angle = (i / total) * 2 * Math.PI - Math.PI / 2
          const dist = radius * (0.4 + Math.random() * 0.6)
          const x = centerX + dist * Math.cos(angle)
          const y = centerY + dist * Math.sin(angle)
          const isFeatured = skill.featured
          const size = isFeatured ? 14 : 10
          const opacity = isFeatured ? 0.9 : 0.5

          return (
            <g key={skill.name} className="cursor-pointer">
              <circle
                cx={x}
                cy={y}
                r={size}
                fill={isFeatured ? "var(--accent)" : "var(--surface)"}
                stroke={isFeatured ? "var(--accent)" : "var(--border)"}
                strokeWidth={isFeatured ? 0 : 1}
                opacity={opacity}
                className="transition-all duration-300 hover:r-2 hover:opacity-100"
              />
              {isFeatured && (
                <circle
                  cx={x}
                  cy={y}
                  r={size + 4}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth={0.5}
                  opacity={0.3}
                />
              )}
              <text
                x={x}
                y={y + size + 10}
                textAnchor="middle"
                fill={isFeatured ? "var(--fg)" : "var(--fg-dim)"}
                fontSize={isFeatured ? "7" : "5.5"}
                fontFamily="var(--font-geist-mono), monospace"
                className="select-none"
              >
                {skill.name.length > 10
                  ? skill.name.slice(0, 9) + "…"
                  : skill.name}
              </text>
            </g>
          )
        })}
      </svg>

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 mt-4 text-[11px] font-mono text-zinc-600">
        <span className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-accent inline-block" />
          featured
        </span>
        <span className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-zinc-700 inline-block" />
          other
        </span>
        <span className="text-zinc-700">{total} technologies</span>
      </div>
    </div>
  )
}
