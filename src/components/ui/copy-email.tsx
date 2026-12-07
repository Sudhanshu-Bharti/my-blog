"use client"

import { useEffect, useState } from "react"

export function CopyEmail({ email, label = "email" }: { email: string; label?: string }) {
  const [ok, setOk] = useState(false)

  useEffect(() => {
    if (!ok) return
    const t = setTimeout(() => setOk(false), 1400)
    return () => clearTimeout(t)
  }, [ok])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setOk(true)
    } catch {
      window.location.href = `mailto:${email}` // clipboard blocked: fall back to opening mail
    }
  }

  return (
    <button type="button" className="copy button" data-ok={ok || undefined} onClick={copy} aria-label={`Copy ${email}`}>
      <span className="idle">{label}</span>
      <span className="done" aria-live="polite">{ok ? "copied" : ""}</span>
    </button>
  )
}
