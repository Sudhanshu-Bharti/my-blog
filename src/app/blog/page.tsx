import { Page } from "@/components/ui/page"
import { Reveal } from "@/components/ui/reveal"
import { byDateDesc, readingTime } from "@/lib/post-dates"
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
// only what the list needs goes to the client, not every post body
const posts = getPosts()
  .sort(byDateDesc)
  .map((p) => ({ slug: p.slug, read: readingTime(p.content), metadata: p.metadata }))

export default async function BlogPage() {
  return (
    <Page>
      <Reveal as="h1" className="page-title">blog</Reveal>
      <Reveal as="p" i={1} className="page-sub">programming, systems, and the occasional tangent.</Reveal>
      <PostsList posts={posts} />
    </Page>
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
