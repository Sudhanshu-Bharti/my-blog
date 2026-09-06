import type { Metadata } from "next"
import { Geist_Mono } from "next/font/google"
import { DM_Sans } from "next/font/google"
import { DM_Serif_Display } from "next/font/google"
import "./globals.css"
import { Navbar } from "../components/navbar"
import {
  CommandPalette,
  CommandPaletteProvider,
} from "@/components/command-palette"
import { ThemeProvider } from "@/components/theme-provider"

const geistMono = Geist_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist-mono",
})

const dmSans = DM_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-dm-sans",
  weight: ["300", "400", "500", "600"],
})

const dmSerif = DM_Serif_Display({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-dm-serif",
  weight: "400",
})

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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${geistMono.variable} ${dmSans.variable} ${dmSerif.variable}`}>
      <body className="min-h-screen font-sans custom-scrollbar overflow-x-hidden bg-[var(--bg)]">
        <ThemeProvider>
          <CommandPaletteProvider>
            <div className="max-w-5xl mx-auto px-6 sm:px-8 lg:px-12 py-10 sm:py-14 w-full">
              <Navbar />
              {children}
              <footer className="mt-20 pt-6 border-t border-[var(--border)] flex items-center justify-between text-xs font-mono text-[var(--fg-dim)]">
                <span>© {new Date().getFullYear()} sudhanshu bharti</span>
                <span>gandhinagar, india</span>
              </footer>
            </div>
            <CommandPalette />
          </CommandPaletteProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
