import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { getPosts } from "@/lib/blog"
import { Reveal, RevealStagger } from "@/components/reveal"

const posts = getPosts()
  .sort((a, b) => {
    try {
      const dateA = a?.metadata?.date ? new Date(a.metadata.date).getTime() : 0
      const dateB = b?.metadata?.date ? new Date(b.metadata.date).getTime() : 0
      return dateB - dateA
    } catch {
      return 0
    }
  })
  .slice(0, 4)

export function BlogSection() {
  return (
    <section className="mb-16 sm:mb-20 md:mb-24">
      <Reveal className="mb-6 sm:mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-[var(--accent)] text-sm font-mono font-bold">005</span>
            <div className="h-px w-8 sm:w-12 bg-[var(--border)]" />
            <span className="text-xs font-mono text-[var(--fg-dim)] uppercase tracking-[0.15em] hidden sm:inline">
              writing
            </span>
          </div>
          <Link
            href="/blog"
            className="flex items-center gap-2 text-xs font-mono text-[var(--fg-dim)] hover:text-[var(--accent)] transition-colors"
          >
            <span className="hidden sm:inline">all posts</span>
            <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>
      </Reveal>

      <RevealStagger>
        <div className="divide-y divide-[var(--border)]">
          {posts.map((post, index) => (
            <Link
              key={index}
              href={`/blog/${post.slug}`}
              className="group block py-4 sm:py-5 flex items-center justify-between hover:bg-[var(--surface-hover)] -mx-2 px-2 transition-colors"
              style={{ transition: "background-color 0.15s ease" }}
            >
              <div className="flex items-center gap-3 sm:gap-5">
                <span className="text-[var(--fg-ghost)] font-mono text-xs w-4 sm:w-5">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="text-[var(--fg)] group-hover:text-[var(--accent)] transition-colors text-[14px] sm:text-[15px]">
                  {post.metadata?.title?.toLowerCase() || "untitled"}
                </span>
              </div>
              <span className="text-xs font-mono text-[var(--fg-dim)]">
                {post?.metadata?.date
                  ? new Date(post.metadata.date).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    }).toLowerCase()
                  : "—"}
              </span>
            </Link>
          ))}
        </div>
      </RevealStagger>
    </section>
  )
}
