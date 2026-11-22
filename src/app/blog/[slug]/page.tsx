import { notFound } from "next/navigation"
import { MDX } from "./mdx"
import { getPostBySlug } from "@/lib/blog"
import Link from "next/link"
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

  return (
    <article className="animate-fade-in-up">
      <Link
        href="/blog"
        className="text-xs font-mono text-[var(--fg-dim)] hover:text-[var(--fg)] transition-colors inline-block mb-8 sm:mb-10"
      >
        ← all posts
      </Link>

      <div className="mb-8 sm:mb-10">
        <p className="text-xs font-mono text-[var(--fg-ghost)] uppercase tracking-[0.15em] mb-3">
          blog · {formatDate(post.metadata.date)}
        </p>
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-serif text-[var(--fg)] leading-tight">
          {post.metadata.title}
        </h1>
      </div>

      <div className="prose max-w-none">
        <MDX source={post.content} />
      </div>
    </article>
  )
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}
