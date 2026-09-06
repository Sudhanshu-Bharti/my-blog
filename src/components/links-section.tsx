import Link from "next/link"

const links = [
  { title: "email", href: "mailto:sudhanshubharti.dev@gmail.com" },
  { title: "x", href: "https://x.com/alchemist6u" },
  { title: "github", href: "https://github.com/sudhanshu-bharti" },
  {
    title: "linkedin",
    href: "https://www.linkedin.com/in/sudhanshu-bharti-877889261",
  },
]

export function LinksSection() {
  return (
    <section className="mb-8 sm:mb-12">
      <div className="flex items-center gap-4 mb-6 sm:mb-8">
        <span className="text-accent text-sm font-mono">006</span>
        <div className="h-px flex-1 bg-[var(--border)]" />
        <span className="text-xs font-mono text-[var(--fg-dim)] uppercase tracking-[0.15em] hidden sm:inline">
          connect
        </span>
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-mono">
        {links.map((link) => (
          <Link
            key={link.title}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--fg-muted)] hover:text-accent transition-colors"
          >
            {link.title}
          </Link>
        ))}
      </div>
    </section>
  )
}
