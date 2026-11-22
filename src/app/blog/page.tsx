import { ScrambleText } from "@/components/scramble-text"
import { PostsList } from "@/components/posts-list"
import { getPosts } from "@/lib/blog"
import { Metadata } from "next"
import fs from "fs"
import path from "path"

export function generateStaticParams() {
  const postsDir = path.join(process.cwd(), "posts")
  const files = fs.readdirSync(postsDir).filter((file) => file.endsWith(".mdx"))

  return files.map((file) => ({
    slug: file.replace(/\.mdx$/, ""),
  }))
}
const posts = getPosts().sort((a, b) => {
  try {
    const dateA = a?.metadata?.date ? new Date(a.metadata.date).getTime() : 0
    const dateB = b?.metadata?.date ? new Date(b.metadata.date).getTime() : 0
    return dateB - dateA
  } catch {
    return 0
  }
})

export default async function BlogPage() {
  return (
    <main className="animate-fade-in-up">
      <div className="mb-16">
        <div className="flex items-center gap-4 mb-6">
          <span className="text-accent text-sm font-mono">002</span>
          <div className="h-px flex-1 bg-[var(--border)]" />
          <span className="text-xs font-mono text-[var(--fg-dim)] uppercase tracking-[0.15em]">
            blog
          </span>
        </div>
        <h1 className="text-[8vw] sm:text-[7rem] md:text-[8rem] leading-[0.88] font-serif text-[var(--fg)]">
          <span className="inline-block">
            <ScrambleText text="blog" />
          </span>
        </h1>
      </div>

      <p className="text-[var(--fg-dim)] text-[14px] mb-8 sm:mb-10 max-w-sm">
        programming, systems, and the occasional tangent.
      </p>

      <div className="text-xs font-mono text-[var(--fg-ghost)] mb-6">
        press <kbd className="px-1.5 py-0.5 bg-[var(--surface)] border border-[var(--border)] text-[var(--fg-dim)]">/</kbd> to search
      </div>

      <PostsList posts={posts} />
    </main>
  )
}

export const metadata: Metadata = {
  title: "Blog",
  description: "Writings on programming, computer science, and more.",
  openGraph: {
    images: [
      {
        url: "https://sudhanshubharti.netlify.app/og/home?title=blog",
      },
    ],
  },
}
