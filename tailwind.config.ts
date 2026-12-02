import type { Config } from "tailwindcss"

export default {
  content: ["./src/components/**/*.{ts,tsx}", "./src/app/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-geist)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        bg: "var(--bg)",
        fg: "var(--fg)",
        mid: "var(--mid)",
        faint: "var(--faint)",
        line: "var(--line)",
        accent: "var(--accent)",
      },
    },
  },
  plugins: [],
} satisfies Config
