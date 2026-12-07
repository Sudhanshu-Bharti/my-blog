export type PortfolioProject = {
  title: string
  description: string
  role: string
  period?: string
  achievements: string[]
  technologies: string[]
  href: string
  featured?: boolean
}

export const portfolioProjects: PortfolioProject[] = [
  {
    title: "ani-tv",
    description: "Watch anime from your terminal, laid out like a streaming site.",
    role: "creator and maintainer",
    period: "Dec 2026 – present",
    achievements: [
      "Cover art drawn in the terminal as real images, with a block-character fallback",
      "Resumes an episode where you stopped, and downloads them to watch offline",
      "One-line install on Windows, macOS and Linux",
    ],
    technologies: ["go", "bubble tea", "ani-cli", "mpv", "anilist"],
    href: "https://github.com/Sudhanshu-Bharti/ani-tv",
    featured: true,
  },
  {
    title: "PandaView",
    description:
      "A modern SQL/PostgreSQL schema visualization and analysis tool.",
    role: "creator and maintainer",
    period: "Apr 2025 – present",
    achievements: [
      "#9 in the Peerlist Week'24 Product launch",
      "Visualizing complex database schemas with a powerful, user-friendly interface",
      "Schema comparison, query analysis, and performance optimization",
    ],
    technologies: ["typescript", "next.js", "drizzle", "tailwind css", "postgresql"],
    href: "https://pandaview.site",
    featured: true,
  },
  {
    title: "Nuevette",
    description: "An open-source learning path generator.",
    role: "creator",
    period: "Feb 2025",
    achievements: [
      "Generates personalized learning paths based on user preferences and goals",
    ],
    technologies: ["nextjs", "typescript", "tailwind css", "gemini"],
    href: "https://nuevette.vercel.app",
  },
  {
    title: "tilewm",
    description:
      "An open-source scratchable and easy-to-use tiling window manager.",
    role: "creator and maintainer",
    period: "Mar 2025",
    achievements: [
      "Lightweight, customizable tiling window manager for Windows",
      "Flexible configuration system for easy customization",
    ],
    technologies: ["c++", "win32 api", "windows", "cmake"],
    href: "https://github.com/sudhanshu-bharti/tilewm",
    featured: true,
  },
]
