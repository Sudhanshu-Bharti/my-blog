"use client"

import React, {
  useState,
  useEffect,
  useRef,
  createContext,
  useContext,
} from "react"
import { useRouter } from "next/navigation"
import { Command, X, SunMoon, Mail, FileText, TerminalSquare, Monitor } from "lucide-react"
import { useTheme } from "./theme-provider"

type CommandPaletteContextType = {
  isOpen: boolean
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>
  isMobileDevice: boolean
}

const CommandPaletteContext = createContext<
  CommandPaletteContextType | undefined
>(undefined)

export function CommandPaletteProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [isMobileDevice, setIsMobileDevice] = useState(false)

  useEffect(() => {
    setIsMobileDevice(
      "ontouchstart" in window ||
      navigator.maxTouchPoints > 0 ||
      (navigator as any).msMaxTouchPoints > 0
    )
  }, [])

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

  const value = {
    isOpen,
    setIsOpen,
    isMobileDevice,
  }

  return (
    <CommandPaletteContext.Provider value={value}>
      {children}
    </CommandPaletteContext.Provider>
  )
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
  description?: string
  icon?: React.ReactNode
  onSelect: () => void
  keywords?: string[]
  category: string
}

const overlayStyle: React.CSSProperties = {
  position: "fixed",
  inset: 0,
  zIndex: 50,
  overflow: "hidden",
  backgroundColor: "rgba(0,0,0,0.65)",
  backdropFilter: "blur(8px)",
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "center",
}

const dialogStyle: React.CSSProperties = {
  backgroundColor: "var(--bg-elevated)",
  border: "1px solid var(--border-strong)",
  boxShadow: "0 25px 60px -15px rgba(0,0,0,0.8), 0 0 0 1px var(--border)",
  overflow: "hidden",
  borderRadius: "0",
  width: "100%",
  maxWidth: "28rem",
  marginTop: "4rem",
}

const inputBoxStyle: React.CSSProperties = {
  backgroundColor: "var(--surface)",
  borderRadius: "6px",
  border: "1px solid var(--border)",
  transition: "border-color 0.15s ease, box-shadow 0.15s ease",
}

export function CommandPalette() {
  const { isOpen, setIsOpen, isMobileDevice } = useCommandPalette()
  const { toggleTheme } = useTheme()
  const [query, setQuery] = useState("")
  const [selectedIndex, setSelectedIndex] = useState(0)
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const selectedItemRef = useRef<HTMLDivElement>(null)

  const pages = [
    { id: "home", name: "Home", path: "/", icon: <Command className="w-4 h-4" /> },
    { id: "blog", name: "Blog", path: "/blog", icon: <FileText className="w-4 h-4" /> },
    { id: "projects", name: "Projects", path: "/projects", icon: <TerminalSquare className="w-4 h-4" /> },
    { id: "uses", name: "Uses", path: "/uses", icon: <Monitor className="w-4 h-4" /> },
  ]

  const sections = [
    { id: "about", name: "About Me", selector: "section.about-me" },
    { id: "blog-section", name: "Blog Posts", selector: "section.blog-section" },
    { id: "links", name: "Social Links", selector: "section.links-section" },
  ]

  const actions = [
    { id: "theme", name: "Toggle Theme", action: () => { toggleTheme(); setIsOpen(false) }, icon: <SunMoon className="w-4 h-4" /> },
    { id: "copy-email", name: "Copy Email", action: () => { navigator.clipboard.writeText("itsmeshubbb@gmail.com"); setIsOpen(false) }, icon: <Mail className="w-4 h-4" /> },
    { id: "source", name: "View Source Code", action: () => { window.open("https://github.com/sudhanshu-bharti/my-blog", "_blank"); setIsOpen(false) }, icon: <Command className="w-4 h-4" /> },
    { id: "contact", name: "Contact Me", action: () => { window.open("mailto:itsmeshubbb@gmail.com", "_blank"); setIsOpen(false) }, icon: <Mail className="w-4 h-4" /> },
    { id: "resume", name: "View Resume", action: () => { window.open("https://drive.google.com/file/d/1NzGhemYC099_I0vO0z2UaeHrgjs9rXy1/view?usp=sharing", "_blank"); setIsOpen(false) }, icon: <FileText className="w-4 h-4" /> },
  ]

  const commands: CommandItem[] = [
    ...pages.map((page) => ({
      id: `page-${page.id}`,
      name: page.name,
      description: `Go to ${page.name} page`,
      icon: page.icon || <Command className="w-4 h-4" />,
      onSelect: () => { router.push(page.path); setIsOpen(false) },
      keywords: [page.name.toLowerCase(), "navigate", "page", "go"],
      category: "Pages",
    })),
    ...sections.map((section) => ({
      id: `section-${section.id}`,
      name: section.name,
      description: `Jump to ${section.name} section`,
      icon: <Command className="w-4 h-4" />,
      onSelect: () => {
        const isHomePage = window.location.pathname === "/" || window.location.pathname === ""
        if (!isHomePage) {
          localStorage.setItem("scrollToSection", section.selector)
          router.push("/")
        } else {
          const el = document.querySelector(section.selector)
          if (el) el.scrollIntoView({ behavior: "smooth", block: "start" })
        }
        setIsOpen(false)
      },
      keywords: [section.name.toLowerCase(), "section", "scroll", "jump"],
      category: "Sections",
    })),
    ...actions.map((action) => ({
      id: `action-${action.id}`,
      name: action.name,
      icon: action.icon,
      onSelect: action.action,
      keywords: [action.name.toLowerCase(), "action"],
      category: "Actions",
    })),
  ]

  const filteredCommands = query === ""
    ? commands
    : commands.filter(
        (c) =>
          c.name.toLowerCase().includes(query.toLowerCase()) ||
          c.description?.toLowerCase().includes(query.toLowerCase()) ||
          c.keywords?.some((k) => k.includes(query.toLowerCase()))
      )

  const groupedCommands = filteredCommands.reduce<Record<string, CommandItem[]>>((acc, c) => {
    if (!acc[c.category]) acc[c.category] = []
    acc[c.category].push(c)
    return acc
  }, {})

  useEffect(() => { setSelectedIndex(0) }, [query])

  useEffect(() => {
    const stored = localStorage.getItem("scrollToSection")
    if (stored) {
      const t = setTimeout(() => {
        const el = document.querySelector(stored)
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" })
        localStorage.removeItem("scrollToSection")
      }, 500)
      return () => clearTimeout(t)
    }
  }, [])

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : ""
    document.documentElement.style.overflow = isOpen ? "hidden" : ""
    return () => {
      document.body.style.overflow = ""
      document.documentElement.style.overflow = ""
    }
  }, [isOpen])

  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => inputRef.current?.focus(), 10)
      return () => clearTimeout(t)
    }
  }, [isOpen])

  useEffect(() => {
    selectedItemRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" })
  }, [selectedIndex])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault()
        setSelectedIndex((p) => p < filteredCommands.length - 1 ? p + 1 : p)
        break
      case "ArrowUp":
        e.preventDefault()
        setSelectedIndex((p) => p > 0 ? p - 1 : p)
        break
      case "Enter":
        e.preventDefault()
        if (filteredCommands.length > 0) filteredCommands[selectedIndex].onSelect()
        break
      case "Escape":
        e.preventDefault()
        setIsOpen(false)
        break
    }
  }

  if (!isOpen) return null

  return (
    <div
      style={overlayStyle}
      onClick={() => setIsOpen(false)}
    >
      <div
        style={{ ...dialogStyle, ...(isMobileDevice ? { borderRadius: 0, maxWidth: "100%", height: "100vh", marginTop: 0 } : { borderRadius: 8 }) }}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search */}
        <div style={{ padding: "0.75rem 1rem", borderBottom: "1px solid var(--border)" }}>
          <div style={{ ...inputBoxStyle, padding: "0.5rem 0.75rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Command className="w-4 h-4 shrink-0" style={{ color: "var(--fg-dim)" }} />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ flex: 1, background: "transparent", border: "none", outline: "none", color: "var(--fg)", fontSize: "0.875rem" }}
              placeholder="Search commands..."
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck="false"
            />
            {isMobileDevice ? (
              <button onClick={(e) => { e.stopPropagation(); setIsOpen(false) }} style={{ background: "none", border: "none", padding: "0.375rem", color: "var(--fg-dim)", cursor: "pointer" }}>
                <X className="w-5 h-5" />
              </button>
            ) : (
              <kbd style={{ display: "none", padding: "0.125rem 0.375rem", fontSize: "0.625rem", backgroundColor: "var(--surface)", border: "1px solid var(--border)", borderRadius: 4, color: "var(--fg-dim)", fontFamily: "monospace" }}>
                ESC
              </kbd>
            )}
          </div>
        </div>

        {/* Results */}
        <div
          style={{
            maxHeight: isMobileDevice ? "calc(100vh - 9rem)" : "60vh",
            overflowY: "auto",
            padding: "0.5rem 0",
            WebkitOverflowScrolling: "touch",
          }}
          className="[&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']"
        >
          {Object.entries(groupedCommands).length > 0 ? (
            Object.entries(groupedCommands).map(([category, items]) => (
              <div key={category} style={{ marginBottom: "0.5rem" }}>
                <div style={{ padding: "0.375rem 0.75rem", fontSize: "0.625rem", fontWeight: 600, color: "var(--fg-dim)", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                  {category}
                </div>
                <div>
                  {items.map((item, index) => {
                    const isSelected = filteredCommands.indexOf(item) === selectedIndex
                    return (
                      <div
                        key={item.id}
                        ref={isSelected ? selectedItemRef : null}
                        onClick={() => item.onSelect()}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.75rem",
                          padding: isMobileDevice ? "0.875rem 0.75rem" : "0.5rem 0.75rem",
                          borderRadius: 6,
                          cursor: "pointer",
                          backgroundColor: isSelected ? "var(--accent-glow)" : "transparent",
                          color: isSelected ? "var(--accent)" : "var(--fg-muted)",
                          transition: "background-color 0.1s ease, color 0.1s ease",
                        }}
                        onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.backgroundColor = "var(--surface-hover)" }}
                        onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.backgroundColor = "transparent" }}
                        className={isMobileDevice ? "touch-manipulation" : ""}
                      >
                        <div style={{
                          width: 24, height: 24, display: "flex", alignItems: "center", justifyContent: "center",
                          borderRadius: 4, border: `1px solid ${isSelected ? "var(--accent)" : "var(--border)"}`,
                          backgroundColor: isSelected ? "var(--accent-glow)" : "var(--surface)",
                          color: isSelected ? "var(--accent)" : "var(--fg-dim)",
                          transition: "all 0.15s ease",
                        }}>
                          {item.icon || <Command className="w-3.5 h-3.5" />}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: isSelected ? "var(--accent)" : "var(--fg)" }}>
                            {item.name}
                          </div>
                          {item.description && (
                            <div style={{ fontSize: "0.75rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: isSelected ? "var(--accent)" : "var(--fg-dim)" }}>
                              {item.description}
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))
          ) : (
            <div style={{ padding: "3rem 1rem", textAlign: "center", color: "var(--fg-dim)" }}>
              <p>No results found</p>
              <p style={{ fontSize: "0.875rem", marginTop: "0.25rem" }}>Try searching for something else</p>
            </div>
          )}
        </div>

        {/* Footer */}
        {!isMobileDevice && (
          <div style={{ padding: "0.75rem", borderTop: "1px solid var(--border)", backgroundColor: "var(--bg-elevated)", textAlign: "center" }}>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0.75rem 1rem", fontSize: "0.6875rem", color: "var(--fg-dim)" }}>
              <span><kbd style={{ padding: "0.125rem 0.375rem", backgroundColor: "var(--surface)", border: "1px solid var(--border)", borderRadius: 4, marginRight: 4, color: "var(--fg-muted)", fontFamily: "monospace" }}>↑</kbd><kbd style={{ padding: "0.125rem 0.375rem", backgroundColor: "var(--surface)", border: "1px solid var(--border)", borderRadius: 4, marginRight: 4, color: "var(--fg-muted)", fontFamily: "monospace" }}>↓</kbd>to navigate</span>
              <span><kbd style={{ padding: "0.125rem 0.375rem", backgroundColor: "var(--surface)", border: "1px solid var(--border)", borderRadius: 4, marginRight: 4, color: "var(--fg-muted)", fontFamily: "monospace" }}>enter</kbd>to select</span>
              <span><kbd style={{ padding: "0.125rem 0.375rem", backgroundColor: "var(--surface)", border: "1px solid var(--border)", borderRadius: 4, marginRight: 4, color: "var(--fg-muted)", fontFamily: "monospace" }}>esc</kbd>to close</span>
            </div>
          </div>
        )}

        {isMobileDevice && (
          <div style={{ position: "sticky", bottom: 0, padding: "1rem", borderTop: "1px solid var(--border)", backgroundColor: "var(--bg-elevated)" }}>
            <button
              onClick={() => setIsOpen(false)}
              style={{ width: "100%", padding: "0.75rem", backgroundColor: "var(--surface)", border: "1px solid var(--border)", borderRadius: 6, color: "var(--fg)", fontSize: "0.875rem", cursor: "pointer", transition: "background-color 0.15s ease" }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "var(--surface-hover)"}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "var(--surface)"}
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
