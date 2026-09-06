import type { SkillCategory } from "../lib/skills"

export function SkillStack({ categories }: { categories: SkillCategory[] }) {
  return (
    <div className="space-y-3 sm:space-y-4">
      {categories.map((cat) => (
        <div key={cat.name} className="flex items-baseline gap-3">
          <span className="text-[11px] font-mono text-[var(--accent)] uppercase tracking-[0.12em] w-20 shrink-0 font-medium">
            {cat.name}
          </span>
          <div className="flex flex-wrap gap-x-2 gap-y-1">
            {cat.skills.map((skill) => (
              <span
                key={skill}
                className="text-[13px] text-[var(--fg-muted)] hover:text-[var(--fg)] transition-colors cursor-default"
              >
                {skill}
                <span className="text-[var(--fg-ghost)] mr-2">·</span>
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
