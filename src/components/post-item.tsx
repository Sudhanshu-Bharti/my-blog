import { type MDXFileData } from "@/lib/blog"
import Link from "next/link"

type PostItemProps = {
  post: MDXFileData
  isSelected?: boolean
}

export function PostItem({ post, isSelected }: PostItemProps) {
  return (
    <div
      className={`relative group py-4 border-b border-[var(--border)] last:border-0 transition-colors ${
        isSelected ? "bg-[var(--surface-hover)]" : "hover:bg-[var(--surface)]"
      } -mx-2 px-2 rounded-sm`}
    >
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
        <div className="flex-1">
          <Link
            href={`/blog/${post.slug}`}
            prefetch={true}
            className="text-[var(--fg)] font-medium hover:text-[var(--accent)] transition-colors text-[15px] group-hover:underline decoration-[var(--accent)]/30 underline-offset-4"
          >
            {(post.metadata?.title || "Untitled Post").toLowerCase()}
          </Link>

          {post.metadata?.description && (
            <p className="text-sm text-[var(--fg-dim)] mt-1 line-clamp-1 hidden sm:block">
              {post.metadata.description}
            </p>
          )}
        </div>

        <div className="flex items-center text-xs font-mono text-[var(--fg-ghost)] shrink-0">
          <span>
            {post.metadata?.date
              ? new Date(post.metadata.date)
                  .toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })
                  .toLowerCase()
              : "no date"}
          </span>
        </div>
      </div>
    </div>
  )
}
