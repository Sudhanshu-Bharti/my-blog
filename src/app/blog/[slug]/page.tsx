import { notFound } from "next/navigation"
import { MDX } from "./mdx"
import { getPostBySlug } from "@/lib/blog"
import Link from "next/link"
import { Page } from "@/components/ui/page"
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

  return (
    <Page>
      <article>
        <Reveal className="mono" style={{ marginBottom: 28, color: "var(--mid)" }}>
          <Link href="/blog" className="ul">
            ← all posts
          </Link>
        </Reveal>
        <Reveal as="p" i={1} className="mono" style={{ color: "var(--faint)", marginBottom: 6 }}>
          {formatDate(post.metadata.date)}
        </Reveal>
        <Reveal as="h1" i={2} style={{ fontSize: 22, fontWeight: 500, letterSpacing: "-0.015em", lineHeight: 1.3, marginBottom: 40 }}>
          {post.metadata.title}
        </Reveal>
        <Reveal i={3} className="prose">
          <MDX source={post.content} />
        </Reveal>
      </article>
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
