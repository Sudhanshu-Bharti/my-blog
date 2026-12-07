import { ViewTransition, type ReactNode } from "react"

/** Ties a post's title in a list to the heading on its page, so it glides between the two on navigation. */
export function PostTitle({ slug, children }: { slug: string; children: ReactNode }) {
  return (
    <ViewTransition name={`post-${slug}`} share="text-morph" default="none">
      {children}
    </ViewTransition>
  )
}
