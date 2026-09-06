"use client"

import React, { useState } from "react"

export type SkillCategory = {
  name: string
  icon: React.ReactNode
  skills: string[]
  color: string
  weight?: number
}

export type TreemapSkillItem = {
  name: string
  size: number
  color: string
  iconUrl?: string
  category: string
  allCategories?: string[]
}

export function TreemapSkills({ categories }: { categories: SkillCategory[] }) {
  const skillsData: TreemapSkillItem[] = []

  const categoryWeights: Record<string, number> = {
    Frontend: 1.4,
    Backend: 1.4,
    Database: 0.9,
    Design: 1.1,
    Languages: 1.0,
  }

  const skillWeights: Record<string, number> = {
    React: 1.9,
    "Next.js": 1.9,
    TailwindCSS: 1.7,
    TypeScript: 1.9,
    JavaScript: 1.6,
    "Node.js": 1.7,
    Express: 1.6,
    "C++": 1.2,
    PostgreSQL: 1.3,
    MongoDB: 1.2,
    Zustand: 1.4,
    "Shadcn UI": 1.5,
    "Drizzle ORM": 1.3,
    Figma: 1.2,
    "UI/UX": 1.3,
    C: 0.8,
    Java: 0.7,
  }

  const customIcons: Record<string, string> = {
    Zustand:
      "https://user-images.githubusercontent.com/958486/218346783-72be5ae3-b953-4dd7-b239-788a882fdad6.svg",
    "Shadcn UI":
      "https://images.seeklogo.com/logo-png/51/1/shadcn-ui-logo-png_seeklogo-519786.png",
    "Drizzle ORM":
      "https://raw.githubusercontent.com/drizzle-team/drizzle-orm/50a8b163e6209e7dbd72e370556d0a87ec01fd8f/misc/readme/logo-github-sq-dark.svg",
    "Next.js":
      "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nextjs/nextjs-original.svg",
    "Node.js":
      "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nodejs/nodejs-original.svg",
  }

  const skillMap = new Map<
    string,
    {
      categories: string[]
      size: number
      color: string
      iconUrl: string
    }
  >()

  categories.forEach((category) => {
    const categoryWeight = categoryWeights[category.name] || 1

    category.skills.forEach((skill) => {
      const safeSkill = skill || ""
      const skillWeight = skillWeights[safeSkill] || 1
      const size = Math.floor(
        skillWeight * categoryWeight * 100 + Math.random() * 50,
      )

      const formattedSkill =
        typeof safeSkill === "string" ? safeSkill : String(safeSkill)
      const iconUrl =
        customIcons[formattedSkill] ||
        (formattedSkill
          ? `https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/${formattedSkill.toLowerCase()}/${formattedSkill.toLowerCase()}-original.svg`
          : "")

      if (skillMap.has(skill)) {
        const existing = skillMap.get(skill)!
        if (!existing.categories.includes(category.name)) {
          existing.categories.push(category.name)
          existing.size = Math.max(existing.size, size) * 1.15
        }
      } else {
        skillMap.set(skill, {
          categories: [category.name],
          size,
          color: category.color,
          iconUrl,
        })
      }
    })
  })

  skillMap.forEach((info, skillName) => {
    const primaryCategory = info.categories[0]
    const categoryDisplay =
      info.categories.length > 1
        ? `${primaryCategory}${info.categories.length > 2 ? "+" : ""}`
        : primaryCategory

    skillsData.push({
      name: skillName,
      size: info.size,
      color: info.color,
      iconUrl: info.iconUrl,
      category: categoryDisplay,
      allCategories: info.categories,
    })
  })

  return (
    <div className="w-full overflow-hidden mt-4">
      <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-sm p-4">
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-zinc-800/50">
          <div className="text-zinc-500 font-mono text-xs">
            {skillsData.length} Technologies
          </div>
        </div>

        <TreemapLayout data={skillsData} />
      </div>
    </div>
  )
}

function TreemapLayout({ data }: { data: TreemapSkillItem[] }) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [hoveredItem, setHoveredItem] = useState<string | null>(null)

  const sortedData = [...data].sort((a, b) => b.size - a.size)

  const categoryBg: Record<string, string> = {
    Frontend: "bg-blue-500/8",
    Backend: "bg-emerald-500/8",
    Database: "bg-violet-500/8",
    Design: "bg-pink-500/8",
    Languages: "bg-amber-500/8",
  }

  const categoryBorder: Record<string, string> = {
    Frontend: "border-blue-500/20",
    Backend: "border-emerald-500/20",
    Database: "border-violet-500/20",
    Design: "border-pink-500/20",
    Languages: "border-amber-500/20",
  }

  const handleItemClick = (item: TreemapSkillItem) => {
    if (item.allCategories && item.allCategories.length > 0) {
      const primary = item.allCategories[0]
      setSelectedCategory(selectedCategory === primary ? null : primary)
    }
  }

  const isHighlighted = (item: TreemapSkillItem) => {
    if (!selectedCategory) return false
    return item.allCategories?.includes(selectedCategory) || false
  }

  const isDimmed = (item: TreemapSkillItem) => {
    if (!selectedCategory) return false
    return !isHighlighted(item)
  }

  return (
    <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-1.5 auto-rows-fr min-h-[320px]">
      {sortedData.map((item, index) => {
        const baseSize = Math.max(
          1,
          Math.min(3, Math.ceil(item.size / 140)),
        )
        const size = baseSize

        let sizeClass = ""
        if (size >= 3) {
          sizeClass = "col-span-2 row-span-2"
        } else if (size >= 2) {
          sizeClass = "col-span-2 row-span-1"
        } else {
          sizeClass = "col-span-1 row-span-1"
        }

        const primaryCat = item.allCategories?.[0] || "default"
        const bgClass = categoryBg[primaryCat] || "bg-zinc-800/30"
        const borderClass = categoryBorder[primaryCat] || "border-zinc-800/50"
        const isHovered = hoveredItem === item.name
        const isHighlightedItem = isHighlighted(item)
        const isDimmedItem = isDimmed(item)

        return (
          <div
            key={`${item.name}-${index}`}
            className={`
              ${sizeClass}
              relative p-2 rounded-sm border
              ${bgClass}
              ${borderClass}
              transition-all duration-150
              flex flex-col justify-between
              group cursor-pointer
              min-h-[64px]
              ${isHighlightedItem ? "ring-1 ring-accent/50 z-20" : ""}
              ${isDimmedItem ? "opacity-30" : ""}
              ${isHovered && !isDimmedItem ? "z-10 scale-[1.02]" : ""}
            `}
            onClick={() => handleItemClick(item)}
            onMouseEnter={() => setHoveredItem(item.name)}
            onMouseLeave={() => setHoveredItem(null)}
          >
            <div className="flex items-start justify-between">
              <div
                className={`px-1 py-0.5 rounded text-[9px] font-mono ${
                  isHighlightedItem
                    ? "bg-accent/20 text-accent"
                    : "bg-zinc-800/60 text-zinc-400"
                }`}
              >
                {Math.floor(item.size)}
              </div>
            </div>
            <div className="flex flex-col items-center justify-center flex-1 space-y-1">
              {item.iconUrl && (
                <img
                  src={item.iconUrl}
                  alt={item.name}
                  className="w-4 h-4 object-contain opacity-80 group-hover:opacity-100 transition-opacity"
                  onError={(e) => {
                    ;(e.target as HTMLImageElement).style.display = "none"
                  }}
                />
              )}
              <div
                className={`text-[10px] font-mono leading-tight text-center ${
                  isHighlightedItem ? "text-accent" : "text-zinc-300"
                }`}
              >
                {item.name}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
