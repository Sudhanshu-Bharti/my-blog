import Link from "next/link"

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center">
      <h1 className="text-[10rem] sm:text-[12rem] leading-none font-bold text-[var(--border)] mb-2">
        404
      </h1>
      <p className="text-[var(--fg-dim)] text-sm font-mono mb-8">
        page not found
      </p>
      <Link
        href="/"
        className="text-sm text-[var(--fg-muted)] hover:text-accent transition-colors font-mono border-b border-[var(--border)] hover:border-accent/40 pb-0.5"
      >
        return home
      </Link>
    </div>
  )
}
