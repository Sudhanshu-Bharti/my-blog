"use client"

import { useEffect, useState, useRef } from "react"
import { useRouter } from "next/navigation"
import type { MDXFileData } from "@/lib/blog"
import { PostItem } from "./post-item"

type PostsProps = {
  posts: MDXFileData[]
}

export function Posts({ posts }: PostsProps) {
  const [isSearching, setIsSearching] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedIndex, setSelectedIndex] = useState(0)
  const router = useRouter()
  const selectedItemRef = useRef<HTMLDivElement>(null)
  const filteredPosts = posts.filter((item) =>
    item?.metadata?.title
      ? item.metadata.title.toLowerCase().includes(searchQuery.toLowerCase())
      : false
  )

  useEffect(() => {
    setSelectedIndex(0)
  }, [searchQuery])

  const scrollSelectedIntoView = () => {
    if (selectedItemRef.current) {
      selectedItemRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      })
    }
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "/" && !isSearching) {
        e.preventDefault()
        setIsSearching(true)
      } else if (e.key === "Escape" && isSearching) {
        setIsSearching(false)
        setSearchQuery("")
        document.activeElement instanceof HTMLElement &&
          document.activeElement.blur()
      } else if (
        isSearching &&
        (((e.ctrlKey || e.metaKey) && (e.key === "j" || e.key === "k")) ||
          e.key === "ArrowDown" ||
          e.key === "ArrowUp")
      ) {
        e.preventDefault()
        setSelectedIndex((prev) => {
          const isDownward =
            e.key === "ArrowDown" || ((e.ctrlKey || e.metaKey) && e.key === "j")

          const newIndex = isDownward
            ? prev < filteredPosts.length - 1
              ? prev + 1
              : prev
            : prev > 0
            ? prev - 1
            : prev

          scrollSelectedIntoView()
          return newIndex
        })
      } else if (isSearching && e.key === "Enter" && filteredPosts.length > 0) {
        router.push(`/blog/${filteredPosts[selectedIndex].slug}`)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isSearching, filteredPosts, selectedIndex, router])

  return (
    <>
      {isSearching && (
        <div className="fixed bottom-6 left-6 right-6 max-w-xl mx-auto bg-[var(--bg-elevated)] border border-[var(--border)] rounded-sm p-4 shadow-2xl z-50">
          <div className="flex items-center text-[var(--fg)] bg-[var(--surface)] rounded-sm px-3 py-2 border border-[var(--border)]">
            <span className="text-[var(--accent)] mr-2 font-mono">/</span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent outline-none text-[var(--fg)] text-sm font-mono"
              autoFocus
              placeholder="Search posts..."
              aria-label="Search posts"
            />
            <kbd className="hidden sm:flex px-2 py-0.5 text-xs bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--fg-dim)] items-center">
              ESC
            </kbd>
          </div>
        </div>
      )}
      <div className="space-y-0">
        {filteredPosts.length > 0 ? (
          filteredPosts.map((item, index) => (
            <div
              key={item.slug}
              ref={
                isSearching && index === selectedIndex ? selectedItemRef : null
              }
            >
              <PostItem
                post={item}
                isSelected={isSearching && index === selectedIndex}
              />
            </div>
          ))
        ) : (
          <div className="py-12 text-center border border-[var(--border)] rounded-sm">
            <p className="text-[var(--fg-dim)] text-sm font-mono">no posts found</p>
          </div>
        )}
      </div>
    </>
  )
}
