"use client"

import React, { createContext, useContext, useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useSkyPhase } from "./sky"

type CommandPaletteContextType = {
  isOpen: boolean
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>
}

const CommandPaletteContext = createContext<CommandPaletteContextType | undefined>(undefined)

export function CommandPaletteProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault()
        setIsOpen((prev) => !prev)
      } else if (e.key === "Escape") {
        setIsOpen(false)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  return <CommandPaletteContext.Provider value={{ isOpen, setIsOpen }}>{children}</CommandPaletteContext.Provider>
}

export function useCommandPalette() {
  const context = useContext(CommandPaletteContext)
  if (context === undefined) {
    throw new Error("useCommandPalette must be used within a CommandPaletteProvider")
  }
  return context
}

type CommandItem = {
  id: string
  name: string
  hint?: string
  onSelect: () => void
  keywords?: string[]
  category: string
}

export function CommandPalette() {
  const { isOpen, setIsOpen } = useCommandPalette()
  const [, cycleSky] = useSkyPhase()
  const [query, setQuery] = useState("")
  const [selectedIndex, setSelectedIndex] = useState(0)
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const selectedItemRef = useRef<HTMLDivElement>(null)

  const close = () => setIsOpen(false)
  const open = (url: string) => {
    window.open(url, "_blank")
    close()
  }

  const pages = [
    { id: "home", name: "Home", path: "/", hint: "h" },
    { id: "blog", name: "Blog", path: "/blog", hint: "b" },
    { id: "projects", name: "Projects", path: "/projects", hint: "p" },
    { id: "uses", name: "Uses", path: "/uses", hint: "u" },
  ]

  const sections = [
    { id: "about", name: "About Me", selector: "section.about-me" },
    { id: "blog-section", name: "Blog Posts", selector: "section.blog-section" },
    { id: "links", name: "Social Links", selector: "footer .signoff" },
  ]

  const actions = [
    { id: "sky", name: "Change the sky", action: () => cycleSky() },
    { id: "sound", name: "Toggle sound", action: () => { dispatchEvent(new KeyboardEvent("keydown", { key: "m" })); close() } },
    { id: "copy-email", name: "Copy Email", action: () => { navigator.clipboard.writeText("itsmeshubbb@gmail.com"); close() } },
    { id: "source", name: "View Source Code", action: () => open("https://github.com/sudhanshu-bharti/my-blog") },
    { id: "contact", name: "Contact Me", action: () => open("mailto:itsmeshubbb@gmail.com") },
    { id: "resume", name: "View Resume", action: () => open("https://drive.google.com/file/d/1NzGhemYC099_I0vO0z2UaeHrgjs9rXy1/view?usp=sharing") },
  ]

  const commands: CommandItem[] = [
    ...pages.map((page) => ({
      id: `page-${page.id}`,
      name: page.name,
      hint: page.hint,
      onSelect: () => { router.push(page.path); close() },
      keywords: [page.name.toLowerCase(), "navigate", "page", "go"],
      category: "pages",
    })),
    ...sections.map((section) => ({
      id: `section-${section.id}`,
      name: section.name,
      onSelect: () => {
        if (window.location.pathname !== "/") {
          localStorage.setItem("scrollToSection", section.selector)
          router.push("/")
        } else {
          document.querySelector(section.selector)?.scrollIntoView({ behavior: "smooth", block: "start" })
        }
        close()
      },
      keywords: [section.name.toLowerCase(), "section", "scroll", "jump"],
      category: "sections",
    })),
    ...actions.map((action) => ({
      id: `action-${action.id}`,
      name: action.name,
      onSelect: action.action,
      keywords: [action.name.toLowerCase(), "action", ...(action.id === "sky" ? ["theme", "dark", "light"] : [])],
      category: "actions",
    })),
  ]

  const q = query.toLowerCase()
  const filteredCommands = q === "" ? commands : commands.filter((c) => c.name.toLowerCase().includes(q) || c.keywords?.some((k) => k.includes(q)))

  const groupedCommands = filteredCommands.reduce<Record<string, CommandItem[]>>((acc, c) => {
    ;(acc[c.category] ??= []).push(c)
    return acc
  }, {})

  useEffect(() => setSelectedIndex(0), [query])

  useEffect(() => {
    const stored = localStorage.getItem("scrollToSection")
    if (!stored) return
    const t = setTimeout(() => {
      document.querySelector(stored)?.scrollIntoView({ behavior: "smooth", block: "start" })
      localStorage.removeItem("scrollToSection")
    }, 500)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    document.documentElement.style.overflow = isOpen ? "hidden" : ""
    if (isOpen) {
      setQuery("")
      const t = setTimeout(() => inputRef.current?.focus(), 10)
      return () => clearTimeout(t)
    }
  }, [isOpen])

  useEffect(() => {
    selectedItemRef.current?.scrollIntoView({ block: "nearest" })
  }, [selectedIndex])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault()
        setSelectedIndex((p) => Math.min(p + 1, filteredCommands.length - 1))
        break
      case "ArrowUp":
        e.preventDefault()
        setSelectedIndex((p) => Math.max(p - 1, 0))
        break
      case "Enter":
        e.preventDefault()
        filteredCommands[selectedIndex]?.onSelect()
        break
      case "Escape":
        e.preventDefault()
        close()
        break
    }
  }

  if (!isOpen) return null

  return (
    <div className="palette-overlay" onClick={close}>
      <div className="palette" role="dialog" aria-modal="true" aria-label="Command palette" onClick={(e) => e.stopPropagation()} onKeyDown={handleKeyDown}>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Type a command or search…"
          aria-label="Search commands"
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck="false"
        />
        <div className="results" role="listbox">
          {filteredCommands.length === 0 ? (
            <div className="empty mono">no results</div>
          ) : (
            Object.entries(groupedCommands).map(([category, items]) => (
              <div key={category}>
                <div className="group mono">{category}</div>
                {items.map((item) => {
                  const index = filteredCommands.indexOf(item)
                  const isSelected = index === selectedIndex
                  return (
                    <div
                      key={item.id}
                      ref={isSelected ? selectedItemRef : null}
                      role="option"
                      aria-selected={isSelected}
                      className="item"
                      onClick={() => item.onSelect()}
                      onMouseMove={() => !isSelected && setSelectedIndex(index)}
                    >
                      <span>{item.name}</span>
                      {item.hint && <span className="mono">{item.hint}</span>}
                    </div>
                  )
                })}
              </div>
            ))
          )}
        </div>
        <div className="foot mono">
          <span>↑↓ navigate</span>
          <span>↵ select</span>
          <span>esc close</span>
        </div>
      </div>
    </div>
  )
}
