import { SkyCaption } from "../sky-caption"

export function Page({ home, children }: { home?: boolean; children: React.ReactNode }) {
  return (
    <main className="page-top" data-page={home ? "home" : undefined}>
      <SkyCaption />
      {children}
    </main>
  )
}
