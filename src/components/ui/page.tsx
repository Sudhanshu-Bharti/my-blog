import { ViewTransition } from "react"
import { SkyCaption } from "../sky-caption"

export function Page({ home, children }: { home?: boolean; children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <main className="page-top" data-page={home ? "home" : undefined}>
        <SkyCaption />
        {children}
      </main>
    </ViewTransition>
  )
}
