import Link from "next/link"
import { Page } from "@/components/ui/page"
import { Reveal } from "@/components/ui/reveal"

export default function NotFound() {
  return (
    <Page>
      <Reveal as="h1" className="page-title">404</Reveal>
      <Reveal as="p" i={1} className="page-sub">page not found</Reveal>
      <Reveal i={2} className="mono" style={{ color: "var(--mid)" }}>
        <Link href="/" className="ul">
          ← return home
        </Link>
      </Reveal>
    </Page>
  )
}
