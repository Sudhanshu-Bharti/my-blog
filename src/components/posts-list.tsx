"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import type { MDXFileData } from "@/lib/blog"
import { shortDate } from "@/lib/post-dates"
import { Row, RowList } from "./ui/row-list"
import { Reveal } from "./ui/reveal"

export function PostsList({ posts }: { posts: MDXFileData[] }) {
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const router = useRouter()

  const q = query.trim().toLowerCase()
  const shown = posts.filter((p) => (p.metadata?.title ?? "").toLowerCase().includes(q))

  useEffect(() => setSelected(0), [query])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = document.activeElement === input.current
      if (e.key === "/" && !typing) {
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
        setSelected((s) => Math.max(0, Math.min(shown.length - 1, s + (down ? 1 : -1))))
      } else if (e.key === "Enter" && shown[selected]) {
        router.push(`/blog/${shown[selected].slug}`)
      } else if (e.key === "Escape") {
        setQuery("")
        input.current?.blur()
      }
    }
    window.addEventListener("keydown", onKey, true)
    return () => window.removeEventListener("keydown", onKey, true)
  }, [shown, selected, router])

  return (
    <>
      <Reveal i={1} className="search mono">
        <input
          ref={input}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="search posts"
          aria-label="Search posts"
          spellCheck={false}
        />
        <kbd aria-hidden="true">/</kbd>
      </Reveal>
      <div>
        <RowList>
          {shown.map((post, i) => (
            <Row
              key={post.slug}
              i={i + 2}
              selected={!!q && i === selected}
              href={`/blog/${post.slug}`}
              title={post.metadata?.title || "untitled"}
              year={shortDate(post.metadata?.date)}
            />
          ))}
        </RowList>
        {shown.length === 0 && <p className="mono" style={{ color: "var(--faint)", paddingTop: 11 }}>nothing matches “{query}”</p>}
      </div>
    </>
  )
}
