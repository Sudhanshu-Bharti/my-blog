import Link from "next/link"
import { getPosts } from "@/lib/blog"
import { byDateDesc, readingTime, shortDate } from "@/lib/post-dates"
import { Section } from "./ui/section"
import { Row, RowList } from "./ui/row-list"
import { PostTitle } from "./ui/post-title"
import { Reveal } from "./ui/reveal"

const posts = getPosts().sort(byDateDesc).slice(0, 4)

export function BlogSection() {
  return (
    <Section label="writing" className="blog-section">
      <RowList>
        {posts.map((post, i) => (
          <Row
            key={post.slug}
            i={i + 1}
            href={`/blog/${post.slug}`}
            title={<PostTitle slug={post.slug}><span>{post.metadata?.title || "untitled"}</span></PostTitle>}
            desc={post.metadata?.description}
            year={`${shortDate(post.metadata?.date)} · ${readingTime(post.content)}`}
          />
        ))}
      </RowList>
      <Reveal i={posts.length + 1} className="mono" style={{ marginTop: 12, color: "var(--mid)" }}>
        <Link href="/blog" className="ul">
          all posts →
        </Link>
      </Reveal>
    </Section>
  )
}
