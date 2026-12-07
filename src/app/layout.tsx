import type { Metadata } from "next"
import { Geist, Geist_Mono, Yrsa } from "next/font/google"
import "./globals.css"
import { Nav } from "@/components/nav"
import { SkyCaption } from "@/components/sky-caption"
import { Footer } from "@/components/footer"
import { Sky, SkyProvider } from "@/components/sky"
import { CommandPalette, CommandPaletteProvider } from "@/components/command-palette"
import { PHASE_SCRIPT } from "@/lib/sky-phase"

const geist = Geist({ subsets: ["latin"], display: "swap", variable: "--font-geist", weight: ["400", "500"] })
const geistMono = Geist_Mono({ subsets: ["latin"], display: "swap", variable: "--font-geist-mono", weight: ["400"] })

const yrsa = Yrsa({ subsets: ["latin"], display: "swap", variable: "--font-yrsa", weight: ["400"] })

export const metadata: Metadata = {
  metadataBase: new URL("https://sudhanshu.live"),
  title: {
    default: "Sudhanshu Bharti",
    template: "%s | Sudhanshu Bharti",
  },
  description: "A developer who builds what might help, knowing it may not.",
  openGraph: {
    title: "Sudhanshu Bharti",
    description: "A developer who builds what might help, knowing it may not.",
    url: "",
    siteName: "Sudhanshu Bharti",
    locale: "en_US",
    type: "website",
    images: ["/og/home"],
  },
  robots: {
    index: true,
    follow: true,
    "max-video-preview": -1,
    "max-image-preview": "large",
    "max-snippet": -1,
  },
  twitter: {
    title: "Sudhanshu Bharti",
    card: "summary_large_image",
    creator: "@alchemist6u",
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-sky="light" suppressHydrationWarning className={`${geist.variable} ${geistMono.variable} ${yrsa.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PHASE_SCRIPT }} />
      </head>
      <body>
        <SkyProvider>
          <CommandPaletteProvider>
            <Sky />
            <div className="wrap">
              <Nav />
              {children}
              <Footer />
            </div>
            <CommandPalette />
          </CommandPaletteProvider>
        </SkyProvider>
      </body>
    </html>
  )
}
