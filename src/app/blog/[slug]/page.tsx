import { notFound } from "next/navigation"
import { MDX } from "./mdx"
import { getPostBySlug, getPosts } from "@/lib/blog"
import { adjacent, readingTime } from "@/lib/post-dates"
import { ReadingProgress } from "@/components/ui/reading-progress"
import Link from "next/link"
import { Page } from "@/components/ui/page"
import { PostTitle } from "@/components/ui/post-title"
import { Reveal } from "@/components/ui/reveal"
import fs from "fs"
import path from "path"


type PageProps = {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  const postsDir = path.join(process.cwd(), "posts")
  const files = fs.readdirSync(postsDir).filter((file) => file.endsWith(".mdx"))

  return files.map((file) => ({
    slug: file.replace(/\.mdx$/, ""),
  }))
}

export async function generateMetadata({ params }: PageProps) {
  const slug = (await params).slug
  const post = getPostBySlug(slug)
  if (!post) return
  const publishedTime = formatDate(post.metadata.date)
  return {
    title: post.metadata.title,
    description: post.metadata.description,
    openGraph: {
      title: post.metadata.title,
      description: post.metadata.description,
      publishedTime,
      type: "article",
      url: `https://sudhanshubharti.netlify.app/blog/${post.slug}`,
      images: [
        {
          url: `https://sudhanshubharti.netlify.app/og/blog?title=${post.metadata.title}`,
        },
      ],
    },
    twitter: {
      title: post.metadata.title,
      description: post.metadata.description,
      card: "summary_large_image",
      creator: "@sudhanshu-bharti",
      images: [
        `https://sudhanshubharti.netlify.app/og/blog?title=${post.metadata.title}&top=${publishedTime}`,
      ],
    },
  }
}

export default async function Post({ params }: PageProps) {
  const slug = (await params).slug
  const post = getPostBySlug(slug)
  if (!post) {
    notFound()
  }
  const { newer, older } = adjacent(getPosts(), slug)

  return (
    <Page>
      <article>
        <Reveal className="mono" style={{ marginBottom: 28, color: "var(--mid)" }}>
          <Link href="/blog" className="ul">
            ← all posts
          </Link>
        </Reveal>
        <Reveal as="p" i={1} className="mono" style={{ color: "var(--faint)", marginBottom: 10 }}>
          {formatDate(post.metadata.date)} · {readingTime(post.content)} read
        </Reveal>
        {/* not a Reveal: it must be visible at once for the title to glide in from the list */}
        <PostTitle slug={slug}>
          <h1 className="page-title" style={{ marginBottom: 12 }}>{post.metadata.title}</h1>
        </PostTitle>
        {post.metadata.description && (
          <Reveal as="p" i={3} style={{ color: "var(--mid)", fontSize: 18, marginBottom: 48, maxWidth: "52ch" }}>
            {post.metadata.description}
          </Reveal>
        )}
        <Reveal i={4} className="prose">
          <MDX source={post.content} />
        </Reveal>
      </article>
      <ReadingProgress />
      <nav className="post-nav" aria-label="More posts">
        {older && (
          <Link href={`/blog/${older.slug}`} className="older">
            <span className="mono">← older</span>
            <span>{older.metadata.title}</span>
          </Link>
        )}
        {newer && (
          <Link href={`/blog/${newer.slug}`} className="newer">
            <span className="mono">newer →</span>
            <span>{newer.metadata.title}</span>
          </Link>
        )}
      </nav>
    </Page>
  )
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}
