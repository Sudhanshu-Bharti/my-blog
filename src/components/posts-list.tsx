"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { groupByYear, shortDate } from "@/lib/post-dates"
import { Row, RowList } from "./ui/row-list"
import { PostTitle } from "./ui/post-title"
import { Reveal } from "./ui/reveal"

export type PostSummary = { slug: string; read: string; metadata: { title: string; description: string; date: string } }

export function PostsList({ posts }: { posts: PostSummary[] }) {
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const router = useRouter()

  const q = query.trim().toLowerCase()
  const groups = groupByYear(
    posts.filter((p) => `${p.metadata.title} ${p.metadata.description}`.toLowerCase().includes(q)),
  )
  const flat = groups.flatMap((g) => g.posts)

  useEffect(() => setSelected(0), [query])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = document.activeElement === input.current
      const inOtherField = !typing && (e.target as HTMLElement).closest?.("input, textarea, [role=dialog]")
      if (e.key === "/" && !typing && !inOtherField) {
        e.preventDefault()
        input.current?.focus()
        return
      }
      if (!typing) return
      const down = e.key === "ArrowDown" || ((e.ctrlKey || e.metaKey) && e.key === "j")
      const up = e.key === "ArrowUp" || ((e.ctrlKey || e.metaKey) && e.key === "k")
      if (down || up) {
        e.preventDefault()
        e.stopImmediatePropagation() // ctrl+k here means "up", not the command palette
        setSelected((s) => Math.max(0, Math.min(flat.length - 1, s + (down ? 1 : -1))))
      } else if (e.key === "Enter" && q && flat[selected]) {
        router.push(`/blog/${flat[selected].slug}`)
      } else if (e.key === "Escape") {
        setQuery("")
        input.current?.blur()
      }
    }
    window.addEventListener("keydown", onKey, true)
    return () => window.removeEventListener("keydown", onKey, true)
  }, [flat, selected, router, q])

  let n = 0
  return (
    <>
      <Reveal i={1} className="search mono">
        <input ref={input} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="search posts" aria-label="Search posts" spellCheck={false} />
        <span style={{ color: "var(--faint)" }}>
          {flat.length}/{posts.length}
        </span>
        <kbd aria-hidden="true">/</kbd>
      </Reveal>
      {groups.map((g) => (
        <section key={g.year} className="year-group">
          <Reveal as="h2" className="year" aria-label={g.year ? `Posts from ${g.year}` : "Undated posts"}>
            {g.year || "—"}
          </Reveal>
          <RowList>
            {g.posts.map((post) => {
              const idx = n++
              return (
                <Row
                  key={post.slug}
                  i={idx + 2}
                  selected={!!q && idx === selected}
                  href={`/blog/${post.slug}`}
                  title={<PostTitle slug={post.slug}><span>{post.metadata.title || "untitled"}</span></PostTitle>}
                  desc={post.metadata.description}
                  year={
                    <>
                      {shortDate(post.metadata.date).split(" ")[0]}
                      <br />
                      <span style={{ color: "var(--faint)" }}>{post.read}</span>
                    </>
                  }
                />
              )
            })}
          </RowList>
        </section>
      ))}
      {flat.length === 0 && (
        <p className="mono" style={{ color: "var(--faint)", paddingTop: 16 }}>
          nothing matches “{query}”
        </p>
      )}
    </>
  )
}
