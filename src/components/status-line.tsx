"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { PHASE_LABEL } from "@/lib/sky-phase"
import { scrollLabel } from "@/lib/status"
import { useSkyPhase } from "./sky"
import { Clock } from "./ui/clock"

type Mode = "NORMAL" | "INSERT" | "VISUAL"
const isField = (el: Element | null) => el instanceof HTMLElement && (el.isContentEditable || ["INPUT", "TEXTAREA"].includes(el.tagName))

/** A vim-style status line: mode, path, last command, clock, sky, wishes and the scroll ruler. */
export function StatusLine() {
  const pathname = usePathname()
  const [phase] = useSkyPhase()
  const [mode, setMode] = useState<Mode>("NORMAL")
  const [ruler, setRuler] = useState("Top")
  const [msg, setMsg] = useState<string | null>(null)
  const [wishes, setWishes] = useState<number | null>(null)

  useEffect(() => {
    let clear: ReturnType<typeof setTimeout>
    const update = () => {
      const sel = getSelection()?.toString()
      setMode(isField(document.activeElement) ? "INSERT" : sel ? "VISUAL" : "NORMAL")
    }
    const onScroll = () => setRuler(scrollLabel(scrollY, document.documentElement.scrollHeight - innerHeight))
    const onEcho = (e: Event) => {
      setMsg((e as CustomEvent<string>).detail)
      clearTimeout(clear)
      clear = setTimeout(() => setMsg(null), 2600)
    }
    const onWish = (e: Event) => setWishes((e as CustomEvent<number>).detail)
    setWishes(Number(localStorage.getItem("wishes") ?? 0))
    onScroll()
    document.addEventListener("focusin", update)
    document.addEventListener("focusout", () => setTimeout(update))
    document.addEventListener("selectionchange", update)
    addEventListener("scroll", onScroll, { passive: true })
    addEventListener("status-echo", onEcho)
    addEventListener("wish", onWish)
    return () => {
      clearTimeout(clear)
      document.removeEventListener("focusin", update)
      document.removeEventListener("selectionchange", update)
      removeEventListener("scroll", onScroll)
      removeEventListener("status-echo", onEcho)
      removeEventListener("wish", onWish)
    }
  }, [])

  return (
    <div className="statusline mono">
      <span className="mode" data-mode={mode}>
        {mode}
      </span>
      <span className="path">~{pathname === "/" ? "/" : pathname}</span>
      <span className="echo" key={msg ?? "idle"}>
        {msg ?? (wishes ? `✦ ${wishes} wish${wishes === 1 ? "" : "es"} made here` : ":help  ⌘K")}
      </span>
      <span className="right">
        <Clock /> ist{phase ? ` · ${PHASE_LABEL[phase]}` : ""}
        <span className="ruler">{ruler}</span>
      </span>
    </div>
  )
}
